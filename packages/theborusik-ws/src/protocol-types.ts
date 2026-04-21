/**
 * Типы транспортного уровня: имена типов сообщений на wire и формы, общие для клиента этого протокола.
 * Бизнес-DTO и имена методов API задаются в каждом приложении отдельно.
 */

import type { Message } from "./types"

export enum MessageType {
  Login = "Login",
  AuthResult = "AuthResult",
  ReAuth = "ReAuth",
  ReAuthResult = "ReAuthResult",
  Logout = "Logout",
  LogoutResult = "LogoutResult",
  Request = "Request",
  Response = "Response",
  Event = "Event",
  Error = "Error",
  Ping = "Ping",
  Pong = "Pong",
  ChangePassword = "ChangePassword",
  RequireConfirm = "RequireConfirm",
  ConfirmOperation = "ConfirmOperation",
  CancelConfirmOperation = "CancelConfirmOperation",
  RenewConfirmationCode = "RenewConfirmationCode",
  Subscribe = "Subscribe",
  Unsubscribe = "Unsubscribe",
  UnsubscribeAll = "UnsubscribeAll",
  GetPermissions = "GetAllPermissions",
  SessionValidate = "SessionValidate",
  SessionProlongation = "SessionProlongate",
}

/** Тело типичного запроса Login/ReAuth на wire (как уходит в Payload после шифрования). */
export interface AuthRequest {
  Login: string
  Password: string
  DeviceId: string
  Encrypted: boolean
  PublicKey: string
}

/** Логическое сообщение после расшифровки, с `Type` из перечисления wire. */
export type TypedMessage<TPayload extends Record<string, unknown> = Record<string, unknown>> = Omit<
  Message<TPayload>,
  "Type"
> & { Type: MessageType }
