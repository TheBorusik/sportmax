export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue }

export type PayloadBase = Record<string, unknown>

/**
 * Envelope used by the server on the wire.
 */
export interface WsMessage<T = unknown> {
  Payload: T
  AdditionalData?: string
  Encrypted?: boolean
  Nonce?: string
  AuthenticationTag?: string
}

/**
 * Decrypted logical message.
 */
export interface Message<TPayload extends PayloadBase = PayloadBase> {
  Type: string
  CorrelationId: string
  TimeStamp: string
  TTL?: string
  ExecutionDuration?: string
  Payload: TPayload
}

export interface ServerError {
  Code?: string
  Message?: string
}

export interface WebSocketEvents {
  onConnecting?: (value: boolean) => void
  onConnected?: (value: boolean) => void
  onAuthenticating?: (value: boolean) => void
  onAuthenticated?: (value: boolean) => void
  onRequiredAuth?: () => void
  onConnectionError?: () => void
}

export type WebSocketDebugDirection = "request" | "response"

export interface WebSocketDebugMessage {
  direction: WebSocketDebugDirection
  type: string
  data: unknown
  raw?: string
  success?: boolean
}

