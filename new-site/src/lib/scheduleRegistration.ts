/**
 * Правила записи на групповые тренировки (время — МСК):
 * - Запись открывается за 2 дня до тренировки в 09:00
 * - Запись закрывается за 1 час до начала тренировки
 * - Если тренировка уже идёт или прошла — запись недоступна
 */


function parseTime(timeStr: string): { h: number; m: number } {
  const [h, m] = timeStr.split(":").map(Number);
  return { h: h ?? 0, m: m ?? 0 };
}

/**
 * Создаёт timestamp (UTC ms) для указанной даты и времени в Москве
 */
function moscowToUtcMs(year: number, month: number, day: number, hour: number, minute: number): number {
  return Date.UTC(year, month - 1, day, hour - 3, minute);
}

export type RegistrationStatus =
  | { canRegister: true }
  | { canRegister: false; reason: string };

export function getRegistrationStatus(
  workoutDate: Date,
  timeStr: string
): RegistrationStatus {
  const now = Date.now();
  const { h, m } = parseTime(timeStr);

  const y = workoutDate.getFullYear();
  const mo = workoutDate.getMonth() + 1;
  const d = workoutDate.getDate();

  const workoutStartMs = moscowToUtcMs(y, mo, d, h, m);
  const registrationOpenMs = moscowToUtcMs(y, mo, d - 2, 9, 0);
  const registrationCloseMs = workoutStartMs - 60 * 60 * 1000;

  if (now < registrationOpenMs) {
    const openDate = new Date(registrationOpenMs);
    const dd = String(openDate.getUTCDate()).padStart(2, "0");
    const mm = String(openDate.getUTCMonth() + 1).padStart(2, "0");
    return { canRegister: false, reason: `Запись откроется ${dd}.${mm} в 09:00 (МСК)` };
  }

  if (now >= workoutStartMs) {
    return { canRegister: false, reason: "Тренировка уже началась или завершена" };
  }

  if (now >= registrationCloseMs) {
    return { canRegister: false, reason: "Запись закрыта (менее часа до начала)" };
  }

  return { canRegister: true };
}
