import { AuthWebSocket, createAuthWebSocket } from "./auth-websocket"

/**
 * Добавляет к экземпляру {@link AuthWebSocket} доменные методы без объявления подкласса.
 * Методы могут замыкать `client` или вызывать `this.sendRequest`, если заданы как `function` (не стрелка).
 *
 * @example
 * ```ts
 * createClient: (opts) => {
 *   const ws = createAuthWebSocket(opts)
 *   return extendAuthWebSocket(ws, {
 *     getProfile: () => ws.sendRequest({}, "My.Api.Profile"),
 *   })
 * }
 * ```
 */
export function extendAuthWebSocket<M extends object>(client: AuthWebSocket, extensions: M): AuthWebSocket & M {
  return Object.assign(client, extensions) as AuthWebSocket & M
}
