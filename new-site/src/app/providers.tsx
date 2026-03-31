"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { WebSocketProvider, WebSocketStatusOverlays } from "@theborusik/ws-react";
import { sportmaxWebSocketOverlays } from "@/components/websocket/websocket-overlays";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <WebSocketProvider>
        <WebSocketStatusOverlays components={sportmaxWebSocketOverlays} />
        {children}
      </WebSocketProvider>
    </QueryClientProvider>
  );
}
