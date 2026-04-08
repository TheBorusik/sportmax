"use client";

import { useState, useCallback } from "react";
import { useApi } from "@/lib/ws-api";

type PushStatus = "idle" | "requesting" | "subscribing" | "subscribed" | "unsupported" | "denied" | "error";

export function usePushNotifications(userId?: string) {
  const api = useApi();
  const [status, setStatus] = useState<PushStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const subscribe = useCallback(async () => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      setStatus("unsupported");
      setError("Push-уведомления не поддерживаются в этом браузере");
      return false;
    }

    setStatus("requesting");
    setError(null);

    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus("denied");
        setError("Разрешение на уведомления отклонено");
        return false;
      }

      setStatus("subscribing");

      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        throw new Error("VAPID ключ не настроен");
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey) as BufferSource,
      });

      if (!api) throw new Error("Нет подключения к серверу");
      const json = subscription.toJSON() as {
        endpoint?: string;
        expirationTime?: unknown;
        keys?: { p256dh?: unknown; auth?: unknown };
      };
      const p256dh = json?.keys?.p256dh;
      const auth = json?.keys?.auth;
      if (!p256dh || !auth) throw new Error("Некорректная подписка браузера");

      await api.userPushSubscriptionAdd({
        Endpoint: subscription.endpoint,
        P256dh: String(p256dh),
        Auth: String(auth),
        ExpirationTime:
          typeof json?.expirationTime === "number" ? new Date(json.expirationTime) : undefined,
      });

      setStatus("subscribed");
      return true;
    } catch (err) {
      setStatus("error");
      const message = err instanceof Error ? err.message : "Неизвестная ошибка";
      const isPushServiceUnavailable =
        message.toLowerCase().includes("push service") ||
        message.toLowerCase().includes("not available") ||
        message.toLowerCase().includes("aborterror");

      setError(
        isPushServiceUnavailable
          ? "push_service_unavailable"
          : message
      );
      return false;
    }
  }, [api]);

  const unsubscribe = useCallback(async () => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return false;
    if (!api) throw new Error("Нет подключения к серверу");

    const registration = await navigator.serviceWorker.getRegistration();
    const sub = await registration?.pushManager.getSubscription();
    const endpoint = sub?.endpoint;
    if (endpoint) {
      await api.userPushSubscriptionDelete({ Endpoint: endpoint });
      await sub.unsubscribe().catch(() => {});
    }
    setStatus("idle");
    return true;
  }, [api]);

  const sendTestNotification = useCallback(async () => {
    const apiPrefix = process.env.NEXT_PUBLIC_BASE_PATH || "";
    await fetch(`${apiPrefix}/api/push/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Sportmax",
        body: "Тестовое уведомление",
        userId: userId || undefined,
      }),
    });
  }, [userId]);

  return { status, error, subscribe, unsubscribe, sendTestNotification };
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}
