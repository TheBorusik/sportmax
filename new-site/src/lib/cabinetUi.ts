/**
 * Единый файл: view-models ЛК + адаптеры ответов API под старый UI.
 * Адаптеры учитывают поля дат как `Date` из `ws-api` (после `reviveDatesInPayload`).
 */

/** Главная ЛК: лента акций, если с сервера пусто — как в исходном макете. */
export const dashboardPromoFallback = [
  { slug: "smart-start", title: "Smart Start", desc: "Начни с персональной тренировки" },
  { slug: "sportmax-challenge", title: "#SportmaxChallenge", desc: "Челлендж 100 дней" },
  { slug: "guest-visit", title: "Гостевой визит", desc: "Приведи друга" },
] as const;

/** Каталог тарифов на странице абонемента, если `subscriptionPlanQuery` вернул пусто (как в макете c147fc2). */
export type SubscriptionPlanCardUi = {
  key: string;
  name: string;
  priceRub: number;
  desc: string;
};

export const subscriptionCatalogFallback: {
  daytime: SubscriptionPlanCardUi[];
  full: SubscriptionPlanCardUi[];
  punch: SubscriptionPlanCardUi[];
} = {
  daytime: [
    { key: "d1", name: "Дневной 1 месяц", priceRub: 2499, desc: "До 17:00 • 1 месяц" },
    { key: "d2", name: "Дневной 3 месяца", priceRub: 6499, desc: "До 17:00 • 3 месяца" },
    { key: "d3", name: "Дневной 6 месяцев", priceRub: 11499, desc: "До 17:00 • полгода" },
    { key: "d4", name: "Дневной 12 месяцев", priceRub: 19999, desc: "До 17:00 • год" },
  ],
  full: [
    { key: "f1", name: "Полный 1 месяц", priceRub: 2999, desc: "С утра до ночи • 1 месяц" },
    { key: "f2", name: "Полный 3 месяца", priceRub: 7999, desc: "С утра до ночи • 3 месяца" },
    { key: "f3", name: "Полный 6 месяцев", priceRub: 14499, desc: "С утра до ночи • полгода" },
    { key: "f4", name: "Полный 12 месяцев", priceRub: 24999, desc: "С утра до ночи • год" },
  ],
  punch: [
    { key: "p1", name: "Разовое посещение", priceRub: 1500, desc: "1 визит" },
    { key: "p2", name: "10 занятий", priceRub: 3500, desc: "10 посещений" },
    { key: "p3", name: "40 занятий", priceRub: 12000, desc: "40 посещений" },
  ],
};

/** Слоты «на сегодня» на дашборде: заглушка вёрстки, когда API вернул пусто. */
export const dashboardSchedulePreviewFallback: {
  time: string;
  duration: string;
  name: string;
  trainer: string;
  room: string;
  spots: number;
  booked: boolean;
}[] = [
  {
    time: "09:00",
    duration: "60 мин",
    name: "Йога",
    trainer: "Анна Петрова",
    room: "Зал 1",
    spots: 3,
    booked: false,
  },
  {
    time: "10:30",
    duration: "45 мин",
    name: "Функциональный тренинг",
    trainer: "Иван Сидоров",
    room: "Зал 2",
    spots: 8,
    booked: true,
  },
  {
    time: "12:00",
    duration: "55 мин",
    name: "Пилатес",
    trainer: "Мария Козлова",
    room: "Зал 1",
    spots: 5,
    booked: false,
  },
];

/** Расписание по дням недели (пн=0 … вс=6), как в c147fc2 — если слотов с API нет. */
export type SchedulePageFallbackRow = {
  time: string;
  duration: string;
  name: string;
  trainer: string;
  room: string;
  spots: number;
  registration?: string;
};

const schedulePageFallbackByWeekday: Record<number, SchedulePageFallbackRow[]> = {
  0: [
    { time: "07:00", duration: "45 мин", name: "Утренняя зарядка", trainer: "Иван Сидоров", room: "Зал 1", spots: 15, registration: "Запись откроется 10.03 в 10:00" },
    { time: "09:00", duration: "60 мин", name: "Йога", trainer: "Анна Петрова", room: "Зал 1", spots: 3 },
    { time: "10:30", duration: "45 мин", name: "Функциональный тренинг", trainer: "Иван Сидоров", room: "Зал 2", spots: 8 },
    { time: "12:00", duration: "55 мин", name: "Пилатес", trainer: "Мария Козлова", room: "Зал 1", spots: 5 },
    { time: "18:00", duration: "45 мин", name: "HIIT", trainer: "Дмитрий Волков", room: "Зал 2", spots: 2 },
    { time: "19:30", duration: "50 мин", name: "Стретчинг", trainer: "Анна Петрова", room: "Зал 1", spots: 12 },
  ],
  1: [
    { time: "08:00", duration: "60 мин", name: "CrossFit", trainer: "Дмитрий Волков", room: "Зал 2", spots: 6 },
    { time: "10:00", duration: "55 мин", name: "Бодифлекс", trainer: "Мария Козлова", room: "Зал 1", spots: 10 },
    { time: "12:00", duration: "30 мин", name: "TRX", trainer: "Иван Сидоров", room: "Зал 2", spots: 4 },
    { time: "17:00", duration: "50 мин", name: "Степ-аэробика", trainer: "Анна Петрова", room: "Зал 1", spots: 8 },
    { time: "19:00", duration: "60 мин", name: "Йога", trainer: "Анна Петрова", room: "Зал 1", spots: 7 },
  ],
  2: [
    { time: "09:00", duration: "60 мин", name: "Йога", trainer: "Анна Петрова", room: "Зал 1", spots: 3 },
    { time: "10:30", duration: "45 мин", name: "Функциональный тренинг", trainer: "Иван Сидоров", room: "Зал 2", spots: 8 },
    { time: "12:00", duration: "55 мин", name: "Пилатес", trainer: "Мария Козлова", room: "Зал 1", spots: 5 },
    { time: "18:00", duration: "45 мин", name: "HIIT", trainer: "Дмитрий Волков", room: "Зал 2", spots: 2 },
    { time: "19:30", duration: "50 мин", name: "Стретчинг", trainer: "Анна Петрова", room: "Зал 1", spots: 12 },
  ],
  3: [
    { time: "07:30", duration: "45 мин", name: "Плавание", trainer: "Сергей Новиков", room: "Бассейн", spots: 4 },
    { time: "09:00", duration: "55 мин", name: "Пилатес", trainer: "Мария Козлова", room: "Зал 1", spots: 6 },
    { time: "11:00", duration: "60 мин", name: "Бокс", trainer: "Алексей Иванов", room: "Зал 2", spots: 10 },
    { time: "18:00", duration: "60 мин", name: "Йога", trainer: "Анна Петрова", room: "Зал 1", spots: 5 },
  ],
  4: [
    { time: "08:00", duration: "60 мин", name: "CrossFit", trainer: "Дмитрий Волков", room: "Зал 2", spots: 6 },
    { time: "10:00", duration: "55 мин", name: "Бодифлекс", trainer: "Мария Козлова", room: "Зал 1", spots: 10 },
    { time: "12:00", duration: "30 мин", name: "TRX", trainer: "Иван Сидоров", room: "Зал 2", spots: 4 },
    { time: "17:00", duration: "50 мин", name: "Степ-аэробика", trainer: "Анна Петрова", room: "Зал 1", spots: 8 },
    { time: "19:00", duration: "50 мин", name: "Стретчинг", trainer: "Анна Петрова", room: "Зал 1", spots: 7 },
  ],
  5: [
    { time: "10:00", duration: "60 мин", name: "Йога", trainer: "Анна Петрова", room: "Зал 1", spots: 12 },
    { time: "12:00", duration: "45 мин", name: "Функциональный тренинг", trainer: "Иван Сидоров", room: "Зал 2", spots: 15 },
    { time: "14:00", duration: "45 мин", name: "Детская гимнастика", trainer: "Елена Смирнова", room: "Зал 1", spots: 8 },
  ],
  6: [
    { time: "11:00", duration: "60 мин", name: "Йога", trainer: "Анна Петрова", room: "Зал 1", spots: 15 },
    { time: "13:00", duration: "55 мин", name: "Пилатес", trainer: "Мария Козлова", room: "Зал 1", spots: 10 },
  ],
};

function isoLocalAtTime(selectedDate: Date, hm: string): string {
  const [hs, ms] = hm.split(":");
  const h = Number(hs);
  const m = Number(ms);
  const d = new Date(selectedDate);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

export type SchedulePageFallbackSlot = {
  slotId: number;
  startsAt: string;
  time: string;
  duration: string;
  name: string;
  trainer: string;
  room: string;
  spots: number;
  registration?: string;
};

/** Заглушка расписания на дату, если `scheduleSlotQuery` пустой. Отрицательные `slotId` — без записи через API. */
export function schedulePageFallbackSlotsForDate(selectedDate: Date): SchedulePageFallbackSlot[] {
  const dow = selectedDate.getDay();
  const weekdayIndex = dow === 0 ? 6 : dow - 1;
  const rows = schedulePageFallbackByWeekday[weekdayIndex] ?? schedulePageFallbackByWeekday[0] ?? [];
  return rows.map((w, i) => ({
    slotId: -(weekdayIndex * 100 + i + 1),
    startsAt: isoLocalAtTime(selectedDate, w.time),
    time: w.time,
    duration: w.duration,
    name: w.name,
    trainer: w.trainer,
    room: w.room,
    spots: w.spots,
    registration: w.registration,
  }));
}

/** Каталог магазина c147fc2, если `shopItemGetAll` пустой. `iconHint` — ключ под иконку в UI. */
export type ShopCatalogFallbackItem = {
  id: string;
  name: string;
  price: number;
  desc: string;
  category: string;
  iconHint: "towel" | "sun" | "lock" | "droplets" | "apple";
};

export const shopCatalogFallback: ShopCatalogFallbackItem[] = [
  { id: "towel", name: "Полотенце", price: 150, desc: "Махровое полотенце для зала и душа", category: "Расходники", iconHint: "towel" },
  { id: "sauna", name: "Проход в солярий", price: 200, desc: "1 сеанс до 10 минут", category: "Услуги", iconHint: "sun" },
  { id: "sauna-5", name: "Солярий 5 сеансов", price: 850, desc: "5 посещений солярия", category: "Услуги", iconHint: "sun" },
  { id: "lock", name: "Замок для шкафчика", price: 250, desc: "Кодовый замок", category: "Аксессуары", iconHint: "lock" },
  { id: "water", name: "Вода 0.5 л", price: 80, desc: "Питьевая вода", category: "Питание", iconHint: "droplets" },
  { id: "protein", name: "Протеиновый батончик", price: 120, desc: "После тренировки", category: "Питание", iconHint: "apple" },
  { id: "shake", name: "Протеиновый коктейль", price: 250, desc: "На выбор: шоколад, ваниль, клубника", category: "Питание", iconHint: "droplets" },
  { id: "towel-set", name: "Набор полотенец", price: 399, desc: "2 полотенца (большое + малое)", category: "Расходники", iconHint: "towel" },
];

// ---- Питание (дневник) ----

export type NutritionMealType = "breakfast" | "lunch" | "dinner" | "snack";

export type NutritionMealEntry = {
  id: string;
  type: NutritionMealType;
  time: string;
  name: string;
  calories?: number;
};

export function nutritionDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Пример дня в дневнике, если нет WS или для демонстрации сетки (как c147fc2). */
export const nutritionDiarySampleMeals: NutritionMealEntry[] = [
  { id: "s1", type: "breakfast", time: "08:00", name: "Овсянка с бананом", calories: 320 },
  { id: "s2", type: "lunch", time: "13:00", name: "Куриная грудка с рисом и овощами", calories: 450 },
  { id: "s3", type: "snack", time: "16:00", name: "Йогурт, орехи", calories: 180 },
  { id: "s4", type: "dinner", time: "19:00", name: "Рыба на пару, салат", calories: 380 },
];

// ---- Промо: детальная страница, если `promoQuery` не вернул акцию ----

export function promoDetailFallbackForSlug(slug: string): { title: string; description: string } | null {
  const map: Record<string, { title: string; description: string }> = {
    "smart-start": {
      title: "Smart Start",
      description:
        "Стартовый пакет для новичков: персональная тренировка, разбор техники и рекомендации по нагрузке. Идеально, чтобы уверенно начать занятия в клубе.",
    },
    "sportmax-challenge": {
      title: "#SportmaxChallenge",
      description:
        "Челлендж на 100 дней регулярных тренировок: отслеживайте прогресс, получайте поддержку клуба и бонусы за серию посещений. Подробности у администраторов.",
    },
    "guest-visit": {
      title: "Гостевой визит",
      description:
        "Приведите друга на гостевое занятие: познакомьтесь с залом и групповыми программами. Условия акции уточняйте на reception.",
    },
  };
  return map[slug] ?? null;
}

// ---- Рекомендации тренера ----

export const trainerRecommendationsGeneral: string[] = [
  "Разминайтесь 5–10 минут перед каждой тренировкой",
  "Пейте воду до, во время и после занятий",
  "Соблюдайте интервал 48 часов между силовыми тренировками одних групп мышц",
  "Делайте растяжку после тренировки — это ускорит восстановление",
  "Спите не менее 7 часов для лучших результатов",
];

const trainerRecommendationsAnna: string[] = [
  "Практикуйте йогу минимум 2 раза в неделю для устойчивого прогресса",
  "Утром выполняйте лёгкую разминку и несколько асан на гибкость",
  "После тренировки обязательно делайте шавасану 5–10 минут",
  "Избегайте плотного приёма пищи за 1,5–2 часа до занятия",
  "Сообщите тренеру о любых травмах или дискомфорте до начала",
];

export function trainerRecommendationsForName(trainerName: string): string[] {
  const n = trainerName.trim();
  if (n === "Анна Петрова") return trainerRecommendationsAnna;
  return trainerRecommendationsGeneral;
}

// ---- Анализ тела (InBody-подобный блок) ----

export type CabinetBodyComposition = {
  weight: number;
  height: number;
  bodyFat: number;
  muscleMass: number;
  water: number;
  boneMass: number;
  visceralFat: number;
  bmi: number;
  date: string;
};

/** Демо-замер, если `userBodyAnalysisQuery` пустой (сохраняем вёрстку экрана). */
export const bodyAnalysisCompositionFallback: CabinetBodyComposition = {
  weight: 75.2,
  height: 178,
  bodyFat: 18.5,
  muscleMass: 31.2,
  water: 58,
  boneMass: 3.1,
  visceralFat: 8,
  bmi: 23.7,
  date: "2025-03-15",
};

import type {
  PersonalTrainingPackage,
  Profile,
  Subscription,
  SubscriptionPlan,
  Trainer,
  User,
  UserProfileUpdateRequest,
} from "@/lib/ws-api-models";
import type { Trainer as LegacyTrainer } from "@/lib/trainersData";

// ---- View models (все разделы кабинета) ----

export type CabinetUserDisplay = {
  name: string;
  phone?: string;
  email?: string;
};

export type CabinetProfileForm = {
  birthDate?: string;
  family?: string;
  car?: string;
  weight?: string;
  height?: string;
  address?: string;
  city?: string;
  gender?: string;
};

export type CabinetPersonalPackage = {
  trainerId: number;
  packageName: string;
  totalSessions: number;
  sessionsLeft: number;
};

export type CabinetSubscriptionBanner = {
  planTitle: string;
  subline: string;
  daysLeft: number | null;
};

// ---- Adapters ----

function str(v: unknown): string | undefined {
  if (v == null) return undefined;
  const s = String(v).trim();
  return s || undefined;
}

function numStr(v: unknown): string | undefined {
  if (v == null || v === "") return undefined;
  return String(v);
}

/** Сырой объект профиля (CRUD / процесс): PascalCase и camelCase. */
export function profileRecordToForm(raw: unknown): CabinetProfileForm {
  if (!raw || typeof raw !== "object") return {};
  const o = raw as Record<string, unknown>;
  const pick = (a: string, b?: string) => str(o[a] ?? (b ? o[b] : undefined));
  const birthRaw = o.BirthDate ?? o.birthDate;
  const birthDateStr =
    birthRaw instanceof Date
      ? (Number.isNaN(birthRaw.getTime()) ? undefined : birthRaw.toISOString().slice(0, 10))
      : pick("BirthDate", "birthDate")?.slice(0, 10);
  return {
    birthDate: birthDateStr,
    family: pick("Family", "family"),
    car: pick("Car", "car"),
    weight: numStr(o.Weight ?? o.weight),
    height: numStr(o.Height ?? o.height),
    address: pick("Address", "address"),
    city: pick("City", "city"),
    gender: pick("Gender", "gender"),
  };
}

/**
 * `user` — строка CRUD `User` из ответа Profile.Get / Profile.Update (отдельно от `Profile`).
 * `raw` — необязательный сырой объект профиля для fallback полей.
 */
export function cabinetUserFromProfile(
  profile: Profile | null | undefined,
  user: Pick<User, "Name" | "Phone" | "Email" | "Login"> | null | undefined,
  raw?: unknown,
): CabinetUserDisplay {
  const o = (raw && typeof raw === "object" ? raw : profile ?? {}) as Record<string, unknown>;
  const name =
    str(user?.Name) ||
    str(o.Name as string) ||
    str(o.Login as string) ||
    "Участник";
  return {
    name,
    phone: str(user?.Phone ?? (o.Phone ?? o.phone)),
    email: str(user?.Email ?? user?.Login ?? (o.Email ?? o.email ?? o.Login ?? o.login)),
  };
}

export function subscriptionBannerFromApi(
  sub: Subscription | null | undefined,
  plans: SubscriptionPlan[],
): CabinetSubscriptionBanner {
  if (!sub) {
    return {
      planTitle: "Безлимит Plus",
      subline: "15.06.2025 следующий платёж • 2 999 ₽",
      daysLeft: 94,
    };
  }
  const plan = plans.find((p) => Number(p.Id) === Number(sub.PlanId));
  const ends =
    sub.EndDate instanceof Date && !Number.isNaN(sub.EndDate.getTime()) ? sub.EndDate : null;
  let daysLeft: number | null = null;
  if (ends) {
    const diff = Math.ceil((ends.getTime() - Date.now()) / 86400000);
    daysLeft = Math.max(0, diff);
  }
  const title = plan?.Name ?? "Абонемент";
  const subline =
    ends && !isNaN(ends.getTime()) ? `до ${ends.toLocaleDateString("ru-RU")}` : "дата окончания не указана";
  return { planTitle: title, subline, daysLeft };
}

export function personalPackageFromApi(pkg: PersonalTrainingPackage | null | undefined): CabinetPersonalPackage | null {
  if (!pkg) return null;
  const total = Number(pkg.TotalSessions);
  const left = Math.max(0, Number(pkg.SessionsLeft ?? 0));
  return {
    trainerId: Number(pkg.TrainerId),
    packageName: String(pkg.PackageName ?? ""),
    totalSessions: total,
    sessionsLeft: left,
  };
}

/** Под карточку тренера в старом JSX (picsum по photoSeed). */
export function trainerToLegacyTrainer(t: Trainer | null | undefined, fallbackId: number): LegacyTrainer | null {
  if (!t || !t.Name) return null;
  const id = Number(t.Id ?? fallbackId);
  return {
    id,
    name: String(t.Name),
    specialization: str(t.Title) ?? "",
    experience: "",
    price: undefined,
    rating: Number(t.Rating ?? 0),
    reviews: Number((t as { Reviews?: unknown }).Reviews ?? 0),
    description: "",
    photoSeed: `trainer-${id}`,
    gallerySeeds: [],
    trainerReviews: [],
    isPersonal: Boolean(t.IsPersonal),
  };
}

/** Тело `userProfileUpdate`: поля CRUD `Profile` + опционально `User.Name` (как в DATABASE / CRUD `User`). */
export function profileFormToUpdatePayload(form: CabinetProfileForm, editName: string): UserProfileUpdateRequest {
  const name = editName.trim();
  const weight = form.weight?.trim() ? Number(form.weight.replace(",", ".")) : undefined;
  const height = form.height?.trim() ? Number(form.height.replace(",", ".")) : undefined;
  return {
    Profile: {
      BirthDate: form.birthDate ? new Date(`${form.birthDate}T12:00:00.000Z`) : undefined,
      Gender: form.gender || undefined,
      Family: form.family,
      Car: form.car,
      City: form.city,
      Address: form.address,
      Weight: weight != null && Number.isFinite(weight) ? weight : undefined,
      Height: height != null && Number.isFinite(height) ? height : undefined,
    },
    User: name ? { Name: name } : undefined,
  };
}
