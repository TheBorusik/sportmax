/**
 * Имена полей DTO, которые с сервера приходят ISO-строками, а в приложении представляем как Date.
 * Не трогаем «время суток как строку» (например Meal.Time, ScheduleSlot.StartTime).
 */
const DATE_FIELD_KEYS = new Set([
  "BirthDate",
  "Created",
  "CreatedAt",
  "Date",
  "EndDate",
  "EndsAt",
  "ExpirationTime",
  "From",
  "PaidAt",
  "PurchasedAt",
  "StartDate",
  "StartsAt",
  "To",
  "Updated",
  "UpdatedAt",
  "WorkoutDate",
]);

function isIsoDateLikeString(s: string): boolean {
  if (s.length < 10 || !/^\d{4}-\d{2}-\d{2}/.test(s)) return false;
  const t = Date.parse(s);
  return !Number.isNaN(t);
}

/** Рекурсивно: для перечисленных ключей превращает подходящие строки в Date. */
export function reviveDatesInPayload<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((x) => reviveDatesInPayload(x)) as T;
  }
  if (typeof value !== "object") {
    return value;
  }
  const obj = value as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    let next = reviveDatesInPayload(v);
    if (DATE_FIELD_KEYS.has(k) && typeof next === "string" && isIsoDateLikeString(next)) {
      const d = new Date(next);
      if (!Number.isNaN(d.getTime())) next = d;
    }
    out[k] = next;
  }
  return out as T;
}
