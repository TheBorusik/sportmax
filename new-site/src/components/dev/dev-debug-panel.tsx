"use client";

import { useEffect, useMemo, useState } from "react";

export interface WebSocketDebugMessage {
  id: string;
  timestamp: Date;
  direction: "request" | "response";
  type: string;
  data: unknown;
  raw?: string;
  success: boolean;
}

const WS_MESSAGES_STORAGE_KEY = "sportmax_ws_debug_messages";

function safeJsonStringify(v: unknown): string {
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return String(v);
  }
}

function loadMessagesFromStorage(): WebSocketDebugMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(WS_MESSAGES_STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as Array<Record<string, unknown>>;
    return parsed.map((m) => ({
      id: String(m.id ?? `${Date.now()}-${Math.random()}`),
      timestamp: new Date(String(m.timestamp ?? Date.now())),
      direction: (m.direction === "request" ? "request" : "response") as "request" | "response",
      type: String(m.type ?? ""),
      data: m.data,
      raw: typeof m.raw === "string" ? m.raw : undefined,
      success: Boolean(m.success ?? true),
    }));
  } catch {
    return [];
  }
}

function saveMessagesToStorage(messages: WebSocketDebugMessage[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(WS_MESSAGES_STORAGE_KEY, JSON.stringify(messages));
  } catch {
    // ignore quota / private mode issues
  }
}

let messageStore: WebSocketDebugMessage[] = loadMessagesFromStorage();
const listeners = new Set<(messages: WebSocketDebugMessage[]) => void>();

export function addWebSocketMessage(message: Omit<WebSocketDebugMessage, "id" | "timestamp">) {
  const next: WebSocketDebugMessage = {
    ...message,
    id: `${Date.now()}-${Math.random()}`,
    timestamp: new Date(),
  };

  messageStore = [...messageStore, next];
  if (messageStore.length > 200) messageStore = messageStore.slice(-200);

  saveMessagesToStorage(messageStore);
  listeners.forEach((l) => l(messageStore));
}

export function clearWebSocketMessages() {
  messageStore = [];
  if (typeof window !== "undefined") localStorage.removeItem(WS_MESSAGES_STORAGE_KEY);
  listeners.forEach((l) => l(messageStore));
}

type MessageGroup = {
  correlationId: string;
  requestType: string;
  timestamp: Date;
  request?: WebSocketDebugMessage;
  response?: WebSocketDebugMessage;
};

function getMessageType(msg: WebSocketDebugMessage): string {
  const d = msg.data as any;
  if (msg.type === "Request" && d?.Payload?.Type) return String(d.Payload.Type);
  return msg.type;
}

function groupByCorrelation(messages: WebSocketDebugMessage[]): MessageGroup[] {
  const map = new Map<string, MessageGroup>();
  for (const msg of messages) {
    const d = msg.data as any;
    const correlationId = d?.CorrelationId ? String(d.CorrelationId) : "";
    if (!correlationId) continue;

    if (!map.has(correlationId)) {
      map.set(correlationId, {
        correlationId,
        requestType: getMessageType(msg),
        timestamp: msg.timestamp,
      });
    }

    const g = map.get(correlationId)!;
    if (msg.direction === "request") {
      g.request = msg;
      g.requestType = getMessageType(msg);
      g.timestamp = msg.timestamp;
    } else {
      g.response = msg;
    }
  }

  return [...map.values()].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

export function DevDebugPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<WebSocketDebugMessage[]>(messageStore);
  const groups = useMemo(() => groupByCorrelation(messages), [messages]);

  useEffect(() => {
    listeners.add(setMessages);
    return () => {
      listeners.delete(setMessages);
    };
  }, []);

  // Dev-only: don't show in prod builds.
  if (process.env.NODE_ENV === "production") return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="fixed bottom-4 right-4 z-[9999] rounded-full bg-[#003F93] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#003F93]/90"
        aria-label="Toggle WS debug panel"
      >
        {isOpen ? "WS: Close" : "WS: Debug"}
      </button>

      {isOpen ? (
        <div className="fixed bottom-0 left-0 right-0 z-[9998] h-[70vh] w-full overflow-hidden border-t border-white/10 bg-[#0a0a0b]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="text-sm font-semibold text-white">
              WebSocket Debug ({groups.length})
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clearWebSocketMessages();
                }}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10"
              >
                Очистить
              </button>
            </div>
          </div>

          <div className="h-full overflow-y-auto p-4 pb-10">
            {groups.length === 0 ? (
              <div className="py-8 text-center text-sm text-white/70">Нет сообщений</div>
            ) : (
              <div className="space-y-3">
                {groups.map((g) => {
                  const isError = Boolean(g.response && !g.response.success);
                  const hasResponse = Boolean(g.response);
                  const badgeClass = isError
                    ? "border-red-500/30 bg-red-500/10 text-red-300"
                    : hasResponse
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border-blue-500/30 bg-blue-500/10 text-blue-300";

                  const ts = g.timestamp.toLocaleTimeString("ru-RU", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    fractionalSecondDigits: 3,
                  });

                  return (
                    <details
                      key={g.correlationId}
                      className="rounded-xl border border-white/10 bg-white/5"
                    >
                      <summary className="flex cursor-pointer items-center gap-3 px-4 py-3">
                        <span className={`rounded-full border px-2 py-1 text-xs font-semibold ${badgeClass}`}>
                          {isError ? "ERROR" : hasResponse ? "OK" : "PENDING"}
                        </span>
                        <span className="text-sm font-semibold text-white">{g.requestType}</span>
                        <span className="ml-auto font-mono text-xs text-white/70">{ts}</span>
                      </summary>

                      <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
                        {g.request ? (
                          <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3">
                            <div className="mb-2 flex items-center justify-between">
                              <div className="text-xs font-semibold text-blue-300">↑ REQUEST</div>
                              <button
                                type="button"
                                className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/80 hover:bg-white/10"
                                onClick={() => {
                                  navigator.clipboard.writeText(
                                    g.request?.raw ?? safeJsonStringify(g.request?.data),
                                  );
                                }}
                              >
                                Copy
                              </button>
                            </div>
                            <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-white/10 bg-black/30 p-2 font-mono text-xs text-white/80">
                              {g.request.raw ?? safeJsonStringify(g.request.data)}
                            </pre>
                          </div>
                        ) : null}

                        {g.response ? (
                          <div
                            className={`rounded-xl border p-3 ${
                              isError ? "border-red-500/20 bg-red-500/5" : "border-emerald-500/20 bg-emerald-500/5"
                            }`}
                          >
                            <div className="mb-2 flex items-center justify-between">
                              <div className={`text-xs font-semibold ${isError ? "text-red-300" : "text-emerald-300"}`}>
                                ↓ {isError ? "ERROR" : "RESPONSE"}
                              </div>
                              <button
                                type="button"
                                className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/80 hover:bg-white/10"
                                onClick={() => {
                                  navigator.clipboard.writeText(
                                    g.response?.raw ?? safeJsonStringify(g.response?.data),
                                  );
                                }}
                              >
                                Copy
                              </button>
                            </div>
                            <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-white/10 bg-black/30 p-2 font-mono text-xs text-white/80">
                              {g.response.raw ?? safeJsonStringify(g.response.data)}
                            </pre>
                          </div>
                        ) : null}
                      </div>
                    </details>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}

