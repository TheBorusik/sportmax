"use client";

import { useState } from "react";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { usePushNotifications } from "@/hooks/usePushNotifications";

interface PushNotificationToggleProps {
  userId?: string;
}

export function PushNotificationToggle({ userId }: PushNotificationToggleProps) {
  const { status, error, subscribe, sendTestNotification } = usePushNotifications(userId);
  const [sending, setSending] = useState(false);

  const handleEnable = async () => {
    await subscribe();
  };

  const handleTest = async () => {
    setSending(true);
    try {
      await sendTestNotification();
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const isSubscribed = status === "subscribed";
  const isLoading = status === "requesting" || status === "subscribing";

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex size-10 items-center justify-center rounded-lg ${isSubscribed ? "bg-emerald-500/20" : "bg-[#003F93]/20"}`}>
            {isSubscribed ? (
              <Bell className="size-5 text-emerald-400" />
            ) : (
              <BellOff className="size-5 text-[#003F93]" />
            )}
          </div>
          <div>
            <p className="font-semibold text-white">Push-уведомления</p>
            <p className="text-sm text-gray-400">
              {isSubscribed
                ? "Включены. Вы будете получать напоминания и новости."
                : "Получайте напоминания о записях и новости клуба"}
            </p>
          </div>
        </div>
        {!isSubscribed && !isLoading && status !== "unsupported" && status !== "denied" && (
          <button
            type="button"
            onClick={handleEnable}
            className="rounded-lg bg-[#003F93] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#055ED5]"
          >
            Включить
          </button>
        )}
        {isLoading && (
          <Loader2 className="size-5 animate-spin text-[#003F93]" />
        )}
      </div>
      {error && (
        <div className="mt-3 space-y-2">
          <p className="text-sm text-red-400">
            {error === "push_service_unavailable"
              ? "Сервис push-уведомлений недоступен"
              : error}
          </p>
          {error === "push_service_unavailable" && (
            <div className="space-y-2">
              <div className="rounded-lg bg-white/5 p-3 text-xs text-gray-400">
                <p className="mb-1 font-medium text-gray-300">Попробуйте:</p>
                <ul className="list-inside list-disc space-y-0.5">
                  <li>Использовать Chrome или Firefox на компьютере</li>
                  <li>Отключить блокировщик рекламы</li>
                  <li>Разрешить уведомления в настройках системы</li>
                  <li>Открыть сайт по HTTPS (не в режиме инкогнито)</li>
                </ul>
              </div>
              <button
                type="button"
                onClick={handleEnable}
                className="text-sm text-[#003F93] hover:underline"
              >
                Повторить попытку
              </button>
            </div>
          )}
        </div>
      )}
      {isSubscribed && (
        <button
          type="button"
          onClick={handleTest}
          disabled={sending}
          className="mt-3 text-sm text-[#003F93] hover:underline disabled:opacity-50"
        >
          {sending ? "Отправка…" : "Отправить тестовое уведомление"}
        </button>
      )}
    </div>
  );
}
