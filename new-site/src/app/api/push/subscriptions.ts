// Хранилище подписок для push-уведомлений
// В продакшене заменить на БД (PostgreSQL, MongoDB и т.д.)

export interface StoredPushSubscription {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  expirationTime?: number | null;
}

export const pushSubscriptions = new Map<string, StoredPushSubscription>();
