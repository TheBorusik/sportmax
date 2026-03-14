"use client";

import { CreditCard, Calendar, Zap, Check, Star } from "lucide-react";
import Link from "next/link";

const features = [
  "Безлимитные посещения",
  "Все групповые занятия",
  "Тренажёрный зал",
  "Бассейн и сауна",
  "Консультация тренера",
];

const daytimePlans = [
  { name: "Дневной 1 месяц", price: "2 499 ₽", desc: "До 17:00 • 1 месяц" },
  { name: "Дневной 3 месяца", price: "6 499 ₽", desc: "До 17:00 • 3 месяца" },
  { name: "Дневной 6 месяцев", price: "11 499 ₽", desc: "До 17:00 • полгода" },
  { name: "Дневной 12 месяцев", price: "19 999 ₽", desc: "До 17:00 • год" },
];

const fullPlans = [
  { name: "Полный 1 месяц", price: "2 999 ₽", desc: "С утра до ночи • 1 месяц" },
  { name: "Полный 3 месяца", price: "7 999 ₽", desc: "С утра до ночи • 3 месяца" },
  { name: "Полный 6 месяцев", price: "14 499 ₽", desc: "С утра до ночи • полгода" },
  { name: "Полный 12 месяцев", price: "24 999 ₽", desc: "С утра до ночи • год" },
];

const punchPlans = [
  { name: "Разовое посещение", price: "1 500 ₽", desc: "1 визит" },
  { name: "10 занятий", price: "3 500 ₽", desc: "10 посещений" },
  { name: "40 занятий", price: "12 000 ₽", desc: "40 посещений" },
];

export default function SubscriptionPage() {
  return (
    <div className="p-4 pb-20 lg:p-8">
      <h1 className="mb-6 text-2xl font-bold text-white sm:text-3xl">
        Мой абонемент
      </h1>

      {/* Current subscription */}
      <div className="mb-8 overflow-hidden rounded-2xl border-2 border-[#003F93] bg-gradient-to-br from-[#003F93]/20 to-[#055ED5]/10">
        <div className="p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2">
            <Star className="size-6 fill-amber-400 text-amber-400" />
            <span className="text-sm font-medium text-amber-400">
              Текущий абонемент
            </span>
          </div>
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Безлимит
          </h2>
          <p className="mt-2 text-gray-400">
            Полный доступ ко всем зонам клуба и групповым занятиям
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl bg-white/5 p-4">
              <Calendar className="size-5 text-[#003F93]" />
              <div>
                <p className="text-sm text-gray-400">Действует до</p>
                <p className="font-semibold text-white">15 июня 2025</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-white/5 p-4">
              <Zap className="size-5 text-emerald-400" />
              <div>
                <p className="text-sm text-gray-400">Осталось дней</p>
                <p className="font-semibold text-white">94 дня</p>
              </div>
            </div>
          </div>

          <ul className="mt-6 space-y-3">
            {features.map((f) => (
              <li key={f} className="flex items-center gap-3 text-gray-300">
                <Check className="size-5 shrink-0 text-emerald-400" />
                {f}
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <Link
              href="#renew"
              className="inline-flex items-center gap-2 rounded-lg bg-[#003F93] px-6 py-3 font-medium text-white transition hover:bg-[#055ED5]"
            >
              <CreditCard className="size-5" />
              Продлить абонемент
            </Link>
          </div>
        </div>
      </div>

      {/* Дневные абонементы — до 17:00 */}
      <section id="renew" className="mb-10">
        <h2 className="mb-4 text-xl font-bold text-white">
          Дневной абонемент — до 17:00
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {daytimePlans.map((plan) => (
            <div
              key={plan.name}
              className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50"
            >
              <h3 className="font-semibold text-white">{plan.name}</h3>
              <p className="mt-1 text-2xl font-bold text-[#003F93]">{plan.price}</p>
              <p className="mt-1 text-sm text-gray-400">{plan.desc}</p>
              <button type="button" className="mt-4 w-full rounded-lg bg-[#003F93] py-2 text-sm font-medium text-white transition hover:bg-[#055ED5]">
                Оформить
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Полные абонементы — с утра до ночи */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-bold text-white">
          Полный абонемент — с утра до ночи
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {fullPlans.map((plan) => (
            <div
              key={plan.name}
              className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50"
            >
              <h3 className="font-semibold text-white">{plan.name}</h3>
              <p className="mt-1 text-2xl font-bold text-[#003F93]">{plan.price}</p>
              <p className="mt-1 text-sm text-gray-400">{plan.desc}</p>
              <button type="button" className="mt-4 w-full rounded-lg bg-[#003F93] py-2 text-sm font-medium text-white transition hover:bg-[#055ED5]">
                Оформить
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Разовые и абонементы на занятия */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-white">
          Разовое посещение и абонементы на занятия
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {punchPlans.map((plan) => (
            <div
              key={plan.name}
              className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50"
            >
              <h3 className="font-semibold text-white">{plan.name}</h3>
              <p className="mt-1 text-2xl font-bold text-[#003F93]">{plan.price}</p>
              <p className="mt-1 text-sm text-gray-400">{plan.desc}</p>
              <button type="button" className="mt-4 w-full rounded-lg border border-white/20 py-2 text-sm font-medium text-white transition hover:bg-white/10">
                Оформить
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
