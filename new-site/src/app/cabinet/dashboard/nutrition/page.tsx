"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Utensils, Droplets, Apple, Flame, Check, Coffee, Sun, Moon } from "lucide-react";
import { useNutritionStore, dateKey, type MealEntry, type MealType } from "@/stores/nutritionStore";

const shortDays = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];
const mealLabels: Record<MealType, string> = {
  breakfast: "Завтрак",
  lunch: "Обед",
  dinner: "Ужин",
  snack: "Перекус",
};
const mealIcons: Record<MealType, typeof Coffee> = {
  breakfast: Coffee,
  lunch: Sun,
  dinner: Moon,
  snack: Apple,
};

const sampleMeals: MealEntry[] = [
  { id: "s1", type: "breakfast", time: "08:00", name: "Овсянка с бананом", calories: 320 },
  { id: "s2", type: "lunch", time: "13:00", name: "Куриная грудка с рисом и овощами", calories: 450 },
  { id: "s3", type: "snack", time: "16:00", name: "Йогурт, орехи", calories: 180 },
  { id: "s4", type: "dinner", time: "19:00", name: "Рыба на пару, салат", calories: 380 },
];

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
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { meals } = useNutritionStore();

  const key = dateKey(selectedDate);
  const dayMeals = meals[key]?.length ? meals[key] : sampleMeals;
  const isToday = dateKey(selectedDate) === dateKey(new Date());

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
        isSelected: dateKey(d) === key,
        isToday: dateKey(d) === dateKey(new Date()),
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
          {dayMeals.map((meal) => {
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
              </div>
            );
          })}
        </div>
        {!meals[key]?.length && (
          <p className="mt-3 text-center text-sm text-gray-500">
            {isToday ? "Примерный план питания на сегодня" : "Записей нет"}
          </p>
        )}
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
