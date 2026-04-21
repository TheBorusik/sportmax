import type { Message, ServerError, WebSocketDebugMessage, WebSocketEvents, WsMessage } from "./types"
import { CryptoClient } from "./crypto-client"
import type { SessionStore } from "./storage"
import { createBrowserSessionStore } from "./storage"
import { writeWebSocketDebugToConsole } from "./console-debug"

export interface AuthWebSocketOptions {
  url: string
  events?: WebSocketEvents
  /**
   * Where we keep deviceId / tokenId / message counter / HOTP key.
   * Defaults to browser localStorage store with prefix "theborusik_ws".
   */
  session?: SessionStore
  /**
   * Optional debug hook for request/response logging (UI can subscribe).
   */
  onDebugMessage?: (msg: WebSocketDebugMessage) => void
  /**
   * Если `true` — дублировать отладочные сообщения в `console` (форматированные группы).
   * Решение принимает приложение; библиотека не читает env и конфиги.
   * При передаче одновременно с `onDebugMessage` вызываются оба (сначала пользовательский хук).
   */
  consoleDebug?: boolean
  /**
   * Reconnect attempts limit (default 5).
   */
  maxReconnectAttempts?: number
  /**
   * Base delay in ms for backoff (default 1000).
   */
  reconnectDelayMs?: number
  /**
   * Response timeout for request/response (default 10s).
   */
  defaultTimeoutMs?: number
  /**
   * После `open`: проверить сохранённый `tokenId` / срок и при необходимости отправить `ReAuth`.
   * Если `false`, сеть после `open` не трогаем: при отсутствии или истечении сессии вызывается `onRequiredAuth`;
   * при валидной локальной сессии сокет остаётся в `isAuthenticated: false`, пока сами не вызовете `reauth()` или `login()`.
   * @default true
   */
  reauthorizeOnConnect?: boolean
}

export class AuthWebSocket {
  private ws: WebSocket | null = null
  private reconnectAttempts = 0
  private connectionFailed = false

  private isConnecting = false
  private isConnected = false
  private isAuthenticated = false
  private isAuthenticating = false

  private messageHandlers: Map<string, (data: Message<any>) => void> = new Map()

  private crypto = new CryptoClient()
  private events: WebSocketEvents
  private session: SessionStore

  private maxReconnectAttempts: number
  private reconnectDelay: number
  private defaultTimeoutMs: number
  private reauthorizeOnConnect: boolean
  private onDebugMessage?: (msg: WebSocketDebugMessage) => void

  constructor(private options: AuthWebSocketOptions) {
    this.events = options.events ?? {}
    this.session = options.session ?? createBrowserSessionStore()
    this.maxReconnectAttempts = options.maxReconnectAttempts ?? 5
    this.reconnectDelay = options.reconnectDelayMs ?? 1000
    this.defaultTimeoutMs = options.defaultTimeoutMs ?? 10_000
    this.reauthorizeOnConnect = options.reauthorizeOnConnect ?? true
    const userOnDebug = options.onDebugMessage
    if (options.consoleDebug) {
      this.onDebugMessage = (msg) => {
        userOnDebug?.(msg)
        writeWebSocketDebugToConsole(msg)
      }
    } else {
      this.onDebugMessage = userOnDebug
    }
  }

  retryConnection() {
    this.reconnectAttempts = 0
    this.connectionFailed = false
    return this.connect()
  }

  disconnect() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }

  resetSession() {
    this.session.clearSession()
    this.setConnected(false)
    this.setConnecting(false)
    this.setAuthenticating(false)
    this.setAuthenticated(false)
  }

  getState() {
    return {
      isConnecting: this.isConnecting,
      isConnected: this.isConnected,
      isAuthenticating: this.isAuthenticating,
      isAuthenticated: this.isAuthenticated,
      session: this.session.getSessionInfo(),
    }
  }

  async connect(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) return

    this.setConnected(false)
    this.setConnecting(true)
    this.setAuthenticating(false)
    this.setAuthenticated(false)

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.options.url)

        this.ws.onopen = () => {
          this.reconnectAttempts = 0
          this.setConnecting(false)
          this.setConnected(true)

          this.setAuthenticating(true)
          void this.restoreSessionAfterOpen()
          resolve()
        }

        this.ws.onmessage = async (event) => {
          try {
            const wsMessage: WsMessage = JSON.parse(event.data)
            await this.handleMessage(wsMessage)
          } catch {
            // ignore parse errors
          }
        }

        this.ws.onerror = () => {
          // no details from browser
        }

        this.ws.onclose = () => {
          if (!this.connectionFailed) this.attemptReconnect()
        }
      } catch (err) {
        this.onConnectionError()
        reject(err)
      }
    })
  }

  private attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.onConnectionError()
      return
    }

    this.reconnectAttempts++
    const delay = this.reconnectDelay * this.reconnectAttempts
    setTimeout(() => {
      this.connect().catch(() => {
        // keep trying until max attempts
      })
    }, delay)
  }

  private async handleMessage(wsMessage: WsMessage) {
    const message: Message<any> = await this.crypto.decryptMessage(wsMessage)

    // handshake messages
    if (message.Type === "AuthResult" || message.Type === "ReAuthResult") {
      const { key, tokenId } = await this.crypto.getTokenAndKey((message as any).Payload)
      this.session.initSession({
        key,
        tokenId,
        sessionExpireTime: (message as any).Payload?.SessionExpire,
        sessionExpiresAt: (message as any).Payload?.SessionExpireDate,
      })
      this.setAuthenticating(false)
      this.setAuthenticated(true)
    }

    if (message.Type === "LogoutResult") {
      this.session.clearSession()
      this.setAuthenticated(false)
      this.setAuthenticating(false)
    }

    const handler = this.messageHandlers.get(message.CorrelationId)
    if (handler) handler(message)
  }

  private waitResponseForMessage(message: Message<any>, timeout = this.defaultTimeoutMs): Promise<Message<any>> {
    return new Promise((resolve, reject) => {
      this.onDebugMessage?.({
        direction: "request",
        type: message.Type,
        data: message,
        raw: JSON.stringify(message, null, 2),
      })

      const timeoutId = setTimeout(() => {
        this.messageHandlers.delete(message.CorrelationId)
        reject(new Error("Request timeout"))
      }, timeout)

      this.messageHandlers.set(message.CorrelationId, (responseMessage: Message<any>) => {
        clearTimeout(timeoutId)
        this.messageHandlers.delete(message.CorrelationId)

        const isError = responseMessage.Type === "Error"
        this.onDebugMessage?.({
          direction: "response",
          type: responseMessage.Type,
          data: responseMessage,
          raw: JSON.stringify(responseMessage, null, 2),
          success: !isError,
        })

        if (isError) reject(responseMessage.Payload as ServerError)
        else resolve(responseMessage)
      })
    })
  }

  async login(login: string, password: string) {
    await this.crypto.init()
    const deviceId = this.session.getDeviceId()
    const hash = this.crypto.b64_hmac_sha1(password, deviceId)

    const payload = {
      Login: login,
      Password: hash,
      DeviceId: deviceId,
      Encrypted: true,
      PublicKey: this.crypto.getPublicKey(),
    }

    return await this.authMessage(payload, "Login")
  }

  async reauth(): Promise<Message<any>> {
    if (this.ws?.readyState !== WebSocket.OPEN) throw new Error("WebSocket not connected")

    await this.crypto.init()

    const { tokenId, deviceId } = this.session.getSessionInfo()
    if (!tokenId) throw new Error("No saved tokenId")

    const payload = {
      TokenId: tokenId,
      Encrypted: true,
      DeviceId: deviceId,
      PublicKey: this.crypto.getPublicKey(),
    }

    return await this.authMessage(payload, "ReAuth")
  }

  async logout() {
    return await this.authMessage({}, "Logout")
  }

  async authMessage(payload: any, type: string, correlationId?: string, timeout?: number) {
    const message: Message<any> = {
      CorrelationId: correlationId ?? this.generateCorrelationId(type),
      TimeStamp: new Date().toJSON(),
      Type: type,
      Payload: payload,
    }
    return await this.sendWsMessage(message, timeout)
  }

  async sendRequest(payload: any, apiMethod: string, options?: { ttl?: string; priority?: string; timeoutMs?: number }) {
    const message: Message<any> = {
      CorrelationId: this.generateCorrelationId("Request"),
      TimeStamp: new Date().toJSON(),
      TTL: options?.ttl ?? "00:00:45",
      Type: "Request",
      Payload: {
        Type: apiMethod,
        Payload: payload,
        Priority: options?.priority ?? "Normal",
      },
    }
    return await this.sendWsMessage(message, options?.timeoutMs)
  }

  async sendWsMessage(message: Message<any>, timeout = this.defaultTimeoutMs) {
    const keyCount = this.session.incrementKeyCount()
    const key = this.session.getKey()
    const wsMessage: WsMessage = await this.crypto.createWsMessage(message, this.isAuthenticated, key ?? "", keyCount)

    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(wsMessage))
    return await this.waitResponseForMessage(message, timeout)
  }

  private generateCorrelationId(type: string): string {
    return `${type}_${(Math.random() * 999).toString()}`
  }

  /**
   * Локальная оценка сохранённой сессии до любого сетевого `ReAuth`.
   */
  private evaluateStoredSession(): "missing" | "expired" | "ok" {
    const { tokenId, sessionExpiresAt } = this.session.getSessionInfo()
    if (!tokenId) return "missing"
    if (sessionExpiresAt) {
      const expiryTime = new Date(sessionExpiresAt).getTime()
      if (Date.now() >= expiryTime) return "expired"
    }
    return "ok"
  }

  private async restoreSessionAfterOpen() {
    if (typeof window === "undefined") return

    const status = this.evaluateStoredSession()
    if (status === "missing") {
      this.onRequiredAuth()
      return
    }
    if (status === "expired") {
      this.session.clearSession()
      this.onRequiredAuth()
      return
    }

    if (this.reauthorizeOnConnect) {
      try {
        await this.reauth()
      } catch {
        this.onRequiredAuth()
      }
    } else {
      this.setAuthenticating(false)
    }
  }

  private onRequiredAuth() {
    this.setAuthenticating(false)
    this.setAuthenticated(false)
    this.events.onRequiredAuth?.()
  }

  private onConnectionError() {
    this.setConnecting(false)
    this.setAuthenticating(false)
    this.setAuthenticated(false)
    this.connectionFailed = true
    this.events.onConnectionError?.()
  }

  private setConnecting(value: boolean) {
    this.isConnecting = value
    this.events.onConnecting?.(value)
  }
  private setConnected(value: boolean) {
    this.isConnected = value
    this.events.onConnected?.(value)
  }
  private setAuthenticating(value: boolean) {
    this.isAuthenticating = value
    this.events.onAuthenticating?.(value)
  }
  private setAuthenticated(value: boolean) {
    this.isAuthenticated = value
    this.events.onAuthenticated?.(value)
  }
}

/**
 * Поддерживаемая фабрика клиента библиотеки (внутри — `new AuthWebSocket`).
 * В React обычно не вызывайте сами: `WebSocketProvider` из `@theborusik/ws-react` делает это по умолчанию
 * без `createClient`. Нужна для скриптов, тестов и кода вне React.
 */
export function createAuthWebSocket(options: AuthWebSocketOptions): AuthWebSocket {
  return new AuthWebSocket(options)
}

/**
 * Поверхность клиента для доменного слоя без наследования: `AuthWebSocket` ей удовлетворяет,
 * в тестах можно подставить мок с теми же методами.
 */
export type AuthWebSocketCommands = Pick<
  AuthWebSocket,
  "sendRequest" | "sendWsMessage" | "authMessage" | "login" | "reauth" | "logout"
>

