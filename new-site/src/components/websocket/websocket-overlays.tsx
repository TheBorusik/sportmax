"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

export function WebSocketConnectingOverlay({
  isConnecting,
}: {
  isConnecting: boolean;
}) {
  if (!isConnecting) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div className="w-[min(520px,calc(100vw-2rem))] rounded-[14px] bg-white px-6 py-7 shadow-[0px_20px_60px_rgba(0,0,0,0.25)]">
        <div className="flex items-start gap-4">
          <div className="mt-0.5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#003F93]/10">
            <Loader2 className="h-6 w-6 animate-spin text-[#003F93]" />
          </div>
          <div className="min-w-0">
            <div className="text-lg font-semibold text-black">
              Подключаемся к серверу
            </div>
            <div className="mt-1 text-sm text-black/70">
              Пожалуйста, подождите несколько секунд…
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WebSocketAuthenticatingOverlay({
  isAuthenticating,
}: {
  isAuthenticating: boolean;
}) {
  if (!isAuthenticating) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
      <div className="w-[min(520px,calc(100vw-2rem))] rounded-[14px] bg-white px-6 py-7 shadow-[0px_20px_60px_rgba(0,0,0,0.25)]">
        <div className="flex items-start gap-4">
          <div className="mt-0.5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#003F93]/10">
            <Loader2 className="h-6 w-6 animate-spin text-[#003F93]" />
          </div>
          <div className="min-w-0">
            <div className="text-lg font-semibold text-black">
              Проверяем сессию
            </div>
            <div className="mt-1 text-sm text-black/70">
              Идёт восстановление авторизации…
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WebSocketConnectionErrorOverlay({
  hasConnectionError,
  onRetry,
}: {
  hasConnectionError: boolean;
  onRetry: () => void;
}) {
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    if (!hasConnectionError) setIsRetrying(false);
  }, [hasConnectionError]);

  if (!hasConnectionError) return null;

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      await onRetry();
    } finally {
      // небольшая задержка, чтобы UX не мигал при мгновенном переподключении
      setTimeout(() => setIsRetrying(false), 700);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 backdrop-blur-[2px]">
      <div className="w-[min(680px,calc(100vw-2rem))] rounded-[14px] bg-white px-6 py-7 shadow-[0px_20px_60px_rgba(0,0,0,0.25)]">
        <div className="flex items-start gap-4">
          <div className="mt-0.5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-lg font-semibold text-black">
              Нет соединения с сервером
            </div>
            <div className="mt-1 text-sm text-black/70">
              Проверьте интернет и попробуйте повторить подключение.
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                disabled={isRetrying}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#003F93] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#055ED5] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRetrying ? "animate-spin" : ""}`}
                />
                {isRetrying ? "Подключаемся…" : "Повторить"}
              </button>
              <div className="text-xs text-black/50">
                Если проблема не исчезает — обновите страницу.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Готовый набор слотов для `WebSocketStatusOverlays` из `@theborusik/ws-react`.
 * Пример:
 * `<WebSocketStatusOverlays components={sportmaxWebSocketOverlays} />`
 */
export const sportmaxWebSocketOverlays = {
  Connecting: WebSocketConnectingOverlay,
  Authenticating: WebSocketAuthenticatingOverlay,
  ConnectionError: WebSocketConnectionErrorOverlay,
};

