"use client";

import { useState, useCallback } from "react";

type PushStatus = "idle" | "requesting" | "subscribing" | "subscribed" | "unsupported" | "denied" | "error";

export function usePushNotifications(userId?: string) {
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

      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          userId: userId || subscription.endpoint,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Ошибка при сохранении подписки");
      }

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
  }, [userId]);

  const sendTestNotification = useCallback(async () => {
    const res = await fetch("/api/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Sportmax",
        body: "Это тестовое уведомление из личного кабинета!",
        url: "/cabinet/dashboard",
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Ошибка отправки");
    }

    return res.json();
  }, []);

  return { status, error, subscribe, sendTestNotification };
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
