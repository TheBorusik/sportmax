"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Utensils, Droplets, Apple, Flame, Check, Coffee, Sun, Moon } from "lucide-react";
import {
  nutritionDateKey,
  nutritionDiarySampleMeals,
  type NutritionMealEntry,
  type NutritionMealType,
} from "@/lib/cabinetUi";
import { useApi } from "@/lib/ws-api";

const shortDays = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];
const mealLabels: Record<NutritionMealType, string> = {
  breakfast: "Завтрак",
  lunch: "Обед",
  dinner: "Ужин",
  snack: "Перекус",
};
const mealIcons: Record<NutritionMealType, typeof Coffee> = {
  breakfast: Coffee,
  lunch: Sun,
  dinner: Moon,
  snack: Apple,
};

const dailyTips = [
  { icon: Droplets, title: "Вода", text: "1,5–2 литра воды в день. Пейте за 30 минут до еды и между приёмами пищи." },
  { icon: Apple, title: "Белки", text: "1,2–2 г на кг веса. Курица, рыба, яйца, творог, бобовые." },
  { icon: Flame, title: "Углеводы", text: "Сложные углеводы утром и днём: каши, рис, макароны твёрдых сортов." },
];

const recommendations = [
  "Ешьте каждые 3–4 часа — 4–5 приёмов пищи в день",
  "Завтрак в течение часа после пробуждения",
  "Последний приём пищи за 2–3 часа до сна",
  "Минимум 400 г овощей и фруктов в день",
  "Ограничьте сахар, фастфуд и алкоголь",
];

export default function NutritionPage() {
  const api = useApi();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [serverMeals, setServerMeals] = useState<Record<string, NutritionMealEntry[]>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [newType, setNewType] = useState<NutritionMealType>("breakfast");
  const [newTime, setNewTime] = useState("08:00");
  const [newName, setNewName] = useState("");
  const [newCalories, setNewCalories] = useState<string>("");

  const key = nutritionDateKey(selectedDate);
  const dayMeals = serverMeals[key] ?? [];
  const displayMeals =
    !api && dayMeals.length === 0 ? nutritionDiarySampleMeals : dayMeals;

  useEffect(() => {
    if (!api) return;
    let alive = true;
    api
      .userMealQuery({ Date: selectedDate })
      .then((r) => {
        if (!alive) return;
        setError("");
        const items: NutritionMealEntry[] = (r?.Meals ?? []).map((m) => ({
          id: String(m.Id),
          type: (m.Type as NutritionMealType) ?? "snack",
          time: String(m.Time ?? ""),
          name: String(m.Name ?? ""),
          calories: m.Calories ? Number(m.Calories) : undefined,
        }));
        setServerMeals((prev) => ({ ...prev, [key]: items }));
      })
      .catch(() => {
        // ignore (empty state)
      });
    return () => {
      alive = false;
    };
  }, [api, selectedDate, key]);

  const removeMeal = async (mealId: string) => {
    if (!api) return;
    setIsSaving(true);
    setError("");
    try {
      await api.userMealDelete({ Id: Number(mealId) });
      const r = await api.userMealQuery({ Date: selectedDate });
      const items: NutritionMealEntry[] = (r?.Meals ?? []).map((m) => ({
        id: String(m.Id),
        type: (m.Type as NutritionMealType) ?? "snack",
        time: String(m.Time ?? ""),
        name: String(m.Name ?? ""),
        calories: m.Calories ? Number(m.Calories) : undefined,
      }));
      setServerMeals((prev) => ({ ...prev, [key]: items }));
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Ошибка удаления";
      setError(String(msg));
    } finally {
      setIsSaving(false);
    }
  };

  const addMeal = async () => {
    if (!api) return;
    if (!newName.trim()) return;
    setIsSaving(true);
    setError("");
    try {
      const calories = newCalories.trim() ? Number(newCalories) : undefined;
      await api.userMealAdd({
        Date: selectedDate,
        Type: newType,
        Time: newTime,
        Name: newName.trim(),
        Calories: calories && Number.isFinite(calories) ? calories : undefined,
      });
      setNewName("");
      setNewCalories("");
      const r = await api.userMealQuery({ Date: selectedDate });
      const items: NutritionMealEntry[] = (r?.Meals ?? []).map((m) => ({
        id: String(m.Id),
        type: (m.Type as NutritionMealType) ?? "snack",
        time: String(m.Time ?? ""),
        name: String(m.Name ?? ""),
        calories: m.Calories ? Number(m.Calories) : undefined,
      }));
      setServerMeals((prev) => ({ ...prev, [key]: items }));
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Ошибка добавления";
      setError(String(msg));
    } finally {
      setIsSaving(false);
    }
  };

  const getWeekDates = () => {
    const dates: { date: Date; day: string; num: number; isSelected: boolean; isToday: boolean }[] = [];
    const start = new Date(selectedDate);
    start.setDate(start.getDate() - 3);
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dayNum = d.getDay();
      dates.push({
        date: d,
        day: shortDays[dayNum === 0 ? 6 : dayNum - 1],
        num: d.getDate(),
        isSelected: nutritionDateKey(d) === key,
        isToday: nutritionDateKey(d) === nutritionDateKey(new Date()),
      });
    }
    return dates;
  };

  return (
    <div className="p-4 pb-24 lg:p-8">
      <Link
        href="/cabinet/dashboard/profile"
        className="mb-4 inline-flex items-center gap-2 text-gray-400 transition hover:text-white"
      >
        <ChevronLeft className="size-5" />
        Назад в профиль
      </Link>

      <div className="mb-6 flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-xl bg-[#003F93]/20">
          <Utensils className="size-6 text-[#003F93]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Рекомендации по питанию
          </h1>
          <p className="text-sm text-gray-400">
            Дневник питания и советы
          </p>
        </div>
      </div>

      {/* Календарь с едой */}
      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold text-white">Дневник питания</h2>
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              const next = new Date(selectedDate);
              next.setDate(next.getDate() - 1);
              setSelectedDate(next);
            }}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
          >
            <ChevronLeft className="size-6" />
          </button>
          <p className="text-white">
            {selectedDate.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}
          </p>
          <button
            type="button"
            onClick={() => {
              const next = new Date(selectedDate);
              next.setDate(next.getDate() + 1);
              setSelectedDate(next);
            }}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
          >
            <ChevronRight className="size-6" />
          </button>
        </div>
        <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
          {getWeekDates().map((item) => (
            <button
              key={item.date.toISOString()}
              type="button"
              onClick={() => setSelectedDate(item.date)}
              className={`flex shrink-0 flex-col items-center rounded-xl px-4 py-3 text-sm font-medium transition ${
                item.isSelected
                  ? "bg-[#003F93] text-white"
                  : item.isToday
                    ? "border border-[#003F93]/50 bg-[#003F93]/10 text-white"
                    : "border border-white/10 bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span>{item.day}</span>
              <span className="mt-0.5 text-lg font-bold">{item.num}</span>
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {displayMeals.map((meal) => {
            const Icon = mealIcons[meal.type];
            return (
              <div
                key={meal.id}
                className="flex gap-4 rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#003F93]/20">
                  <Icon className="size-5 text-[#003F93]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-500">{mealLabels[meal.type]} • {meal.time}</p>
                  <p className="font-medium text-white">{meal.name}</p>
                  {meal.calories && (
                    <p className="mt-1 text-sm text-gray-400">{meal.calories} ккал</p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={!api || isSaving || meal.id.startsWith("s")}
                  onClick={() => void removeMeal(meal.id)}
                  className="shrink-0 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 transition hover:bg-white/10 disabled:opacity-50"
                >
                  Удалить
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
          <h3 className="mb-3 text-sm font-semibold text-white">Добавить</h3>
          <div className="grid gap-3 sm:grid-cols-4">
            <label className="text-xs text-gray-400">
              Тип
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as NutritionMealType)}
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
              >
                <option value="breakfast">Завтрак</option>
                <option value="lunch">Обед</option>
                <option value="dinner">Ужин</option>
                <option value="snack">Перекус</option>
              </select>
            </label>
            <label className="text-xs text-gray-400">
              Время
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
              />
            </label>
            <label className="text-xs text-gray-400 sm:col-span-2">
              Название
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Например: творог"
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
              />
            </label>
            <label className="text-xs text-gray-400 sm:col-span-2">
              Калории (опц.)
              <input
                inputMode="numeric"
                value={newCalories}
                onChange={(e) => setNewCalories(e.target.value)}
                placeholder="320"
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
              />
            </label>
            <div className="sm:col-span-2 flex items-end">
              <button
                type="button"
                disabled={!api || isSaving || !newName.trim()}
                onClick={() => void addMeal()}
                className="w-full rounded-lg bg-[#003F93] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#055ED5] disabled:opacity-50"
              >
                {isSaving ? "Сохраняем…" : "Добавить"}
              </button>
            </div>
          </div>
        </div>
        {error ? <p className="mt-3 text-center text-sm text-red-400">{error}</p> : null}
        {displayMeals.length === 0 ? (
          <p className="mt-3 text-center text-sm text-gray-500">Записей нет</p>
        ) : null}
        {!api && displayMeals === nutritionDiarySampleMeals ? (
          <p className="mt-2 text-center text-xs text-gray-500">Пример дня — войдите в кабинет, чтобы вести дневник на сервере.</p>
        ) : null}
      </section>

      {/* Основные принципы */}
      <section className="mb-8 rounded-xl border border-white/10 bg-white/5 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Основные принципы
        </h2>
        <ul className="space-y-3">
          {recommendations.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-gray-300">
              <Check className="mt-0.5 size-5 shrink-0 text-emerald-400" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* Базовые рекомендации по нутриентам */}
      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Базовые рекомендации
        </h2>
        <div className="space-y-4">
          {dailyTips.map((tip, i) => (
            <div
              key={i}
              className="flex gap-4 rounded-xl border border-white/10 bg-white/5 p-4"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#003F93]/20">
                <tip.icon className="size-5 text-[#003F93]" />
              </div>
              <div>
                <h3 className="font-semibold text-white">{tip.title}</h3>
                <p className="mt-1 text-sm text-gray-400">{tip.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Заметка о консультации */}
      <div className="rounded-xl border border-[#003F93]/30 bg-[#003F93]/10 p-5">
        <p className="text-sm text-gray-300">
          Для индивидуального плана питания запишитесь на консультацию к нутрициологу или вашему тренеру в разделе «Тренерский состав».
        </p>
        <Link
          href="/cabinet/dashboard/trainers"
          className="mt-3 inline-block text-sm font-medium text-[#003F93] hover:underline"
        >
          К тренерам →
        </Link>
      </div>
    </div>
  );
}
