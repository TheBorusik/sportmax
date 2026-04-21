"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import {
  AuthWebSocket,
  createAuthWebSocket,
  type AuthWebSocketOptions,
  type SessionStore,
} from "@theborusik/ws"

export type CreateAuthWebSocket<T extends AuthWebSocket = AuthWebSocket> = (options: AuthWebSocketOptions) => T

export type WebSocketContextValue<T extends AuthWebSocket = AuthWebSocket> = {
  ws: T | undefined
  isConnecting: boolean
  isConnected: boolean
  isAuthenticating: boolean
  isAuthenticated: boolean
  hasConnectionError: boolean
  /** Сброс флага ошибки и повторное подключение */
  retryConnection: () => Promise<void>
}

/** Синоним для обратной совместимости */
export type AuthWebSocketContextValue<T extends AuthWebSocket = AuthWebSocket> = WebSocketContextValue<T>

type CtxShape = WebSocketContextValue

const AuthWebSocketContext = createContext<CtxShape | null>(null)

export type ResolveWebSocketUrl = () => string

function readNextPublicWsUrlFromEnv(): string {
  const proc = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process
  const v = proc?.env?.NEXT_PUBLIC_WS_URL
  return v ? String(v) : ""
}

export function defaultResolveWebSocketUrl(): string {
  const fromEnv = readNextPublicWsUrlFromEnv()
  if (fromEnv) return fromEnv

  if (typeof window === "undefined") {
    return "ws://localhost:10086/ws"
  }

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
  const hostname = window.location.hostname

  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return `ws://${hostname}:10086/ws`
  }

  return `${protocol}//${hostname}/ws`
}

export interface WebSocketProviderProps<T extends AuthWebSocket = AuthWebSocket> {
  children: ReactNode
  /** Явный URL; если не задан — берётся resolveUrl() */
  url?: string
  resolveUrl?: ResolveWebSocketUrl
  session?: SessionStore
  /**
   * Редкий escape hatch (тесты, нестандартный подкласс). В обычном приложении **не передавайте** —
   * провайдер сам вызывает `createAuthWebSocket` из `@theborusik/ws`.
   */
  createClient?: CreateAuthWebSocket<T>
  /** Доп. опции AuthWebSocket (кроме url/events/session — их задаёт провайдер) */
  wsOptions?: Omit<AuthWebSocketOptions, "url" | "events" | "session">
  /** Вызывается, когда нужен логин (нет/истёк токен и т.д.) */
  onRequiredAuth?: () => void
  /** После успешной reauth/login по событию сокета */
  onAuthenticated?: (ws: T) => void
  /** После необратимой ошибки соединения (исчерпаны ретраи) */
  onConnectionError?: () => void
}

export function WebSocketProvider<T extends AuthWebSocket = AuthWebSocket>({
  children,
  url: urlProp,
  resolveUrl = defaultResolveWebSocketUrl,
  session,
  createClient,
  wsOptions,
  onRequiredAuth,
  onAuthenticated,
  onConnectionError,
}: WebSocketProviderProps<T>) {
  const [ws, setWs] = useState<T | undefined>()
  const [hasConnectionError, setHasConnectionError] = useState(false)
  const [isConnecting, setIsConnecting] = useState(true)
  const [isConnected, setIsConnected] = useState(false)
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const onRequiredAuthRef = useRef(onRequiredAuth)
  const onAuthenticatedRef = useRef(onAuthenticated)
  const onConnectionErrorRef = useRef(onConnectionError)
  const resolveUrlRef = useRef(resolveUrl)
  const wsOptionsRef = useRef(wsOptions)
  const sessionRef = useRef(session)
  const createClientRef = useRef<CreateAuthWebSocket<T>>(
    (createClient ?? createAuthWebSocket) as CreateAuthWebSocket<T>,
  )

  useEffect(() => {
    onRequiredAuthRef.current = onRequiredAuth
    onAuthenticatedRef.current = onAuthenticated
    onConnectionErrorRef.current = onConnectionError
    resolveUrlRef.current = resolveUrl
    wsOptionsRef.current = wsOptions
    sessionRef.current = session
    createClientRef.current = (createClient ?? createAuthWebSocket) as CreateAuthWebSocket<T>
  }, [onRequiredAuth, onAuthenticated, onConnectionError, resolveUrl, wsOptions, session, createClient])

  useEffect(() => {
    const wsUrl = urlProp ?? resolveUrlRef.current()
    const build = createClientRef.current
    const instance = build({
      ...wsOptionsRef.current,
      url: wsUrl,
      session: sessionRef.current,
      events: {
        onConnecting: setIsConnecting,
        onConnected: setIsConnected,
        onAuthenticating: setIsAuthenticating,
        onAuthenticated: (v) => {
          setIsAuthenticated(v)
          if (v) onAuthenticatedRef.current?.(instance)
        },
        onRequiredAuth: () => {
          setIsAuthenticating(false)
          setIsAuthenticated(false)
          onRequiredAuthRef.current?.()
        },
        onConnectionError: () => {
          setHasConnectionError(true)
          onConnectionErrorRef.current?.()
        },
      },
    })

    setWs(instance)
    void instance.connect()

    return () => {
      instance.disconnect()
    }
  }, [urlProp, wsOptions?.consoleDebug])

  const retryConnection = useCallback(async () => {
    setHasConnectionError(false)
    if (ws) await ws.retryConnection()
  }, [ws])

  const value = useMemo(
    (): WebSocketContextValue<T> => ({
      ws,
      isConnecting,
      isConnected,
      isAuthenticating,
      isAuthenticated,
      hasConnectionError,
      retryConnection,
    }),
    [
      ws,
      isConnecting,
      isConnected,
      isAuthenticating,
      isAuthenticated,
      hasConnectionError,
      retryConnection,
    ],
  )

  return (
    <AuthWebSocketContext.Provider value={value as CtxShape}>{children}</AuthWebSocketContext.Provider>
  )
}

/**
 * Контекст провайдера. Тип `T` нужен только если вы передали свой `createClient`;
 * иначе по умолчанию {@link AuthWebSocket}.
 */
export function useWebSocket<T extends AuthWebSocket = AuthWebSocket>(): WebSocketContextValue<T> {
  const ctx = useContext(AuthWebSocketContext)
  if (!ctx) {
    throw new Error("useWebSocket must be used within WebSocketProvider")
  }
  return ctx as WebSocketContextValue<T>
}

export type WebSocketStatusOverlaysComponents = {
  Connecting?: (props: { isConnecting: boolean }) => ReactNode
  Authenticating?: (props: { isAuthenticating: boolean }) => ReactNode
  ConnectionError?: (props: { hasConnectionError: boolean; onRetry: () => void }) => ReactNode
}

export type WebSocketStatusOverlaysProps = {
  /**
   * UI-слоты. Логику "когда показывать" держим в одном месте — тут.
   * Слоты опциональные: если слот не передан, соответствующий слой не рендерится.
   */
  components?: WebSocketStatusOverlaysComponents
}

/**
 * Универсальные оверлеи статуса WebSocket без UI-зависимостей.
 * Используйте `@theborusik/ws-react-overlay`, чтобы получить готовую UI-реализацию слотов.
 */
export function WebSocketStatusOverlays({ components }: WebSocketStatusOverlaysProps) {
  const { isConnecting, isAuthenticating, hasConnectionError, retryConnection } = useWebSocket()

  const Connecting = components?.Connecting
  const Authenticating = components?.Authenticating
  const ConnectionError = components?.ConnectionError

  return (
    <>
      {Connecting ? <Connecting isConnecting={isConnecting} /> : null}
      {Authenticating ? <Authenticating isAuthenticating={isAuthenticating} /> : null}
      {ConnectionError ? (
        <ConnectionError hasConnectionError={hasConnectionError} onRetry={() => void retryConnection()} />
      ) : null}
    </>
  )
}

export type { AuthWebSocketCommands, AuthWebSocketOptions, SessionStore } from "@theborusik/ws"
export { AuthWebSocket, createAuthWebSocket, createBrowserSessionStore } from "@theborusik/ws"
