"use client";

import { useCallback, useMemo } from "react";
import type { WebSocketDebugMessage } from "@theborusik/ws";
import { WebSocketProvider, WebSocketStatusOverlays, createBrowserSessionStore } from "@theborusik/ws-react";
import { sportmaxWebSocketOverlays } from "@/components/websocket/websocket-overlays";
import { DevDebugPanel, addWebSocketMessage } from "@/components/dev/dev-debug-panel";

const session = createBrowserSessionStore({ prefix: "sportmax" });

export function Providers({ children }: { children: React.ReactNode }) {
  const onDebugMessage = useCallback((msg: WebSocketDebugMessage) => {
    addWebSocketMessage({
      direction: msg.direction,
      type: msg.type,
      data: msg.data,
      raw: msg.raw,
      success: msg.success ?? true,
    });
  }, []);

  const wsOptions = useMemo(
    () => ({
      consoleDebug: process.env.NEXT_PUBLIC_WS_CONSOLE_DEBUG === "1",
      onDebugMessage,
    }),
    [onDebugMessage],
  );

  return (
    <WebSocketProvider
      url={process.env.NEXT_PUBLIC_WS_URL}
      session={session}
      wsOptions={wsOptions}
    >
      <WebSocketStatusOverlays components={sportmaxWebSocketOverlays} />
      {children}
      <DevDebugPanel />
    </WebSocketProvider>
  );
}
