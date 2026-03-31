"use client";

import { useMemo } from "react";
import { useWebSocket } from "@theborusik/ws-react";
import type { AuthWebSocketCommands } from "@theborusik/ws-react";

/**
 * Единая точка входа в WS API проекта.
 * Возвращает `null`, пока нет подключения/авторизации (как минимум для защиты от ранних запросов).
 */
export type Api = AuthWebSocketCommands;

export function useApi(): Api | null {
  const { ws, isConnected, isAuthenticated } = useWebSocket();
  const ready = Boolean(ws && isConnected && isAuthenticated);
  return useMemo(() => (ready ? (ws as unknown as Api) : null), [ready, ws]);
}

