"use client";

import { WebSocketProvider, WebSocketStatusOverlays, createBrowserSessionStore } from "@theborusik/ws-react";
import { sportmaxWebSocketOverlays } from "@/components/websocket/websocket-overlays";
import { DevDebugPanel, addWebSocketMessage } from "@/components/dev/dev-debug-panel";

const session = createBrowserSessionStore({ prefix: "sportmax" });

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WebSocketProvider
      url={process.env.NEXT_PUBLIC_WS_URL}
      session={session}
      wsOptions={{
        onDebugMessage: (msg) => {
          addWebSocketMessage({
            direction: msg.direction,
            type: msg.type,
            data: msg.data,
            raw: msg.raw,
            success: msg.success ?? true,
          });
        },
      }}
    >
      <WebSocketStatusOverlays components={sportmaxWebSocketOverlays} />
      {children}
      <DevDebugPanel />
    </WebSocketProvider>
  );
}
