import type { ScheduleSlot } from "./ws-api-models";

/** Поля слота с сервера (CRUD `ScheduleSlot` или обогащённый ответ). */
export type ScheduleSlotLike = ScheduleSlot & {
  StartTime?: string
  DayOfWeek?: number
  MaxSpots?: number
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Единый разбор слота: либо `StartsAt`/`EndsAt` (если когда‑нибудь отдаст бэкенд),
 * либо `StartTime` (HH:mm) + дата календаря + длительность из справочника типа.
 */
export function scheduleSlotDisplay(
  s: ScheduleSlotLike,
  selectedDate: Date,
  workoutTypeDurationMinutes: (workoutTypeId: number) => number,
): {
  /** Всегда `HH:mm` — для UI и для `getRegistrationStatus` */
  time: string
  durationLabel: string
  /** ISO для записи / сортировки */
  startsAtIso: string
  spots: number
} {
  const cap = s.Capacity != null ? Number(s.Capacity) : Number(s.MaxSpots ?? 0);
  const booked = s.Booked != null ? Number(s.Booked) : 0;
  const spots = Math.max(0, cap - booked);

  const startIso =
    s.StartsAt instanceof Date
      ? s.StartsAt.toISOString()
      : typeof s.StartsAt === "string" && s.StartsAt
        ? s.StartsAt
        : null;
  const endIso =
    s.EndsAt instanceof Date
      ? s.EndsAt.toISOString()
      : typeof s.EndsAt === "string" && s.EndsAt
        ? s.EndsAt
        : null;

  if (startIso) {
    const start = new Date(startIso);
    const end = endIso ? new Date(endIso) : null;
    const time = Number.isNaN(start.getTime())
      ? "—"
      : `${pad2(start.getHours())}:${pad2(start.getMinutes())}`;
    const minutes =
      end && !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())
        ? Math.max(0, Math.round((end.getTime() - start.getTime()) / 60000))
        : 0;
    const durationLabel = minutes ? `${minutes} мин` : "";
    return {
      time,
      durationLabel,
      startsAtIso: startIso,
      spots,
    };
  }

  const raw = s.StartTime?.trim() ?? "";
  const m = /^(\d{1,2}):(\d{2})$/.exec(raw);
  if (!m) {
    return {
      time: "—",
      durationLabel: "",
      startsAtIso: selectedDate.toISOString(),
      spots,
    };
  }

  const h = Number(m[1]);
  const min = Number(m[2]);
  const d = new Date(selectedDate);
  d.setHours(h, min, 0, 0);
  const time = `${pad2(h)}:${pad2(min)}`;
  const dur = workoutTypeDurationMinutes(Number(s.WorkoutTypeId));
  const durationLabel = dur > 0 ? `${dur} мин` : "";

  return {
    time,
    durationLabel,
    startsAtIso: d.toISOString(),
    spots,
  }
}
