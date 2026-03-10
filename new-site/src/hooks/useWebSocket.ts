"use client";

import { useEffect, useRef, useCallback, useState } from "react";

interface UseWebSocketOptions {
  onMessage?: (event: MessageEvent) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onError?: (event: Event) => void;
}

/**
 * Хук для работы с WebSocket.
 * Автоматически переподключается при смене URL.
 */
export function useWebSocket(url: string | null, options: UseWebSocketOptions = {}) {
  const wsRef = useRef<WebSocket | null>(null);
  const [readyState, setReadyState] = useState<number>(WebSocket.CLOSED);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
      setReadyState(WebSocket.CLOSED);
    }
  }, []);

  useEffect(() => {
    if (!url) return;

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      setReadyState(WebSocket.OPEN);
      optionsRef.current.onOpen?.();
    };

    ws.onmessage = (event) => {
      optionsRef.current.onMessage?.(event);
    };

    ws.onclose = () => {
      setReadyState(WebSocket.CLOSED);
      optionsRef.current.onClose?.();
    };

    ws.onerror = (event) => {
      optionsRef.current.onError?.(event);
    };

    return disconnect;
  }, [url, disconnect]);

  return { readyState, disconnect };
}
