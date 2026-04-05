"use client";

import { useEffect, useMemo, useState } from "react";
import { CreditCard, Calendar, Zap, Check, Star } from "lucide-react";
import Link from "next/link";
import { subscriptionBannerFromApi, subscriptionCatalogFallback } from "@/lib/cabinetUi";
import { useApi } from "@/lib/ws-api";
import type { Subscription, SubscriptionPlan, SubscriptionPlanType } from "@/lib/ws-api-models";

const SUBSCRIPTION_PAGE_PLAN_TYPES: SubscriptionPlanType[] = ["daytime", "full", "punch"];

const features = [
  "Безлимитные посещения",
  "Все групповые занятия",
  "Тренажёрный зал",
  "Бассейн и сауна",
  "Консультация тренера",
];

export default function SubscriptionPage() {
  const api = useApi();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [plans, setPlans] = useState<
    { Id: number; Name: string; Type: string; Price: number; DurationDays?: number }[]
  >([]);
  const [allPlans, setAllPlans] = useState<SubscriptionPlan[]>([]);

  useEffect(() => {
    if (!api) return;
    let alive = true;
    (async () => {
      const [cur, plansRes, allRes] = await Promise.all([
        api.userSubscriptionCurrentGet(),
        api.subscriptionPlanQuery({ Types: SUBSCRIPTION_PAGE_PLAN_TYPES }),
        api.subscriptionPlanGetAll({}),
      ]);
      if (!alive) return;

      setSubscription(cur?.Subscription ?? null);
      setAllPlans(allRes?.Plans ?? []);

      setPlans(plansRes.Plans.map((p) => ({
        Id: Number(p.Id),
        Name: String(p.Name),
        Type: String(p.Type),
        Price: Number(p.Price),
        DurationDays: (p as { DurationDays?: unknown } | undefined)?.DurationDays
          ? Number((p as { DurationDays?: unknown }).DurationDays)
          : undefined,
      })));
    })().catch(() => {
      // ignore (empty state)
    });
    return () => {
      alive = false;
    };
  }, [api]);

  const byType = useMemo(() => {
    const map = new Map<string, typeof plans>();
    for (const p of plans) {
      const k = p.Type || "other";
      const arr = map.get(k) ?? [];
      arr.push(p);
      map.set(k, arr);
    }
    return map;
  }, [plans]);

  const banner = useMemo(
    () => (subscription ? subscriptionBannerFromApi(subscription, allPlans) : null),
    [subscription, allPlans],
  );

  const validUntilLabel = useMemo(() => {
    if (!subscription?.EndDate) return "—";
    const d = new Date(subscription.EndDate);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
  }, [subscription]);

  const daysLeftLabel = useMemo(() => {
    if (banner?.daysLeft == null) return "—";
    return `${banner.daysLeft} дн.`;
  }, [banner]);

  const formatPrice = (p: number) => `${new Intl.NumberFormat("ru-RU").format(p)} ₽`;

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
            {banner?.planTitle ?? "Нет активного абонемента"}
          </h2>
          <p className="mt-2 text-gray-400">
            {subscription
              ? "Полный доступ ко всем зонам клуба и групповым занятиям"
              : "Оформите абонемент, чтобы получить доступ к залу и занятиям"}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl bg-white/5 p-4">
              <Calendar className="size-5 text-[#003F93]" />
              <div>
                <p className="text-sm text-gray-400">Действует до</p>
                <p className="font-semibold text-white">{validUntilLabel}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-white/5 p-4">
              <Zap className="size-5 text-emerald-400" />
              <div>
                <p className="text-sm text-gray-400">Осталось дней</p>
                <p className="font-semibold text-white">{daysLeftLabel}</p>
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
          {(byType.get("daytime") ?? []).length > 0
            ? (byType.get("daytime") ?? []).map((plan) => (
                <div
                  key={plan.Id}
                  className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50"
                >
                  <h3 className="font-semibold text-white">{plan.Name}</h3>
                  <p className="mt-1 text-2xl font-bold text-[#003F93]">{formatPrice(plan.Price)}</p>
                  <p className="mt-1 text-sm text-gray-400">
                    {plan.DurationDays ? `${plan.DurationDays} дней` : ""}
                  </p>
                  <button
                    type="button"
                    className="mt-4 w-full rounded-lg bg-[#003F93] py-2 text-sm font-medium text-white transition hover:bg-[#055ED5]"
                  >
                    Оформить
                  </button>
                </div>
              ))
            : subscriptionCatalogFallback.daytime.map((plan) => (
                <div
                  key={plan.key}
                  className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50"
                >
                  <h3 className="font-semibold text-white">{plan.name}</h3>
                  <p className="mt-1 text-2xl font-bold text-[#003F93]">{formatPrice(plan.priceRub)}</p>
                  <p className="mt-1 text-sm text-gray-400">{plan.desc}</p>
                  <button
                    type="button"
                    className="mt-4 w-full rounded-lg bg-[#003F93] py-2 text-sm font-medium text-white transition hover:bg-[#055ED5]"
                  >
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
          {(byType.get("full") ?? []).length > 0
            ? (byType.get("full") ?? []).map((plan) => (
                <div
                  key={plan.Id}
                  className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50"
                >
                  <h3 className="font-semibold text-white">{plan.Name}</h3>
                  <p className="mt-1 text-2xl font-bold text-[#003F93]">{formatPrice(plan.Price)}</p>
                  <p className="mt-1 text-sm text-gray-400">
                    {plan.DurationDays ? `${plan.DurationDays} дней` : ""}
                  </p>
                  <button
                    type="button"
                    className="mt-4 w-full rounded-lg bg-[#003F93] py-2 text-sm font-medium text-white transition hover:bg-[#055ED5]"
                  >
                    Оформить
                  </button>
                </div>
              ))
            : subscriptionCatalogFallback.full.map((plan) => (
                <div
                  key={plan.key}
                  className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50"
                >
                  <h3 className="font-semibold text-white">{plan.name}</h3>
                  <p className="mt-1 text-2xl font-bold text-[#003F93]">{formatPrice(plan.priceRub)}</p>
                  <p className="mt-1 text-sm text-gray-400">{plan.desc}</p>
                  <button
                    type="button"
                    className="mt-4 w-full rounded-lg bg-[#003F93] py-2 text-sm font-medium text-white transition hover:bg-[#055ED5]"
                  >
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
          {(byType.get("punch") ?? []).length > 0
            ? (byType.get("punch") ?? []).map((plan) => (
                <div
                  key={plan.Id}
                  className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50"
                >
                  <h3 className="font-semibold text-white">{plan.Name}</h3>
                  <p className="mt-1 text-2xl font-bold text-[#003F93]">{formatPrice(plan.Price)}</p>
                  <p className="mt-1 text-sm text-gray-400">
                    {plan.DurationDays ? `${plan.DurationDays} дней` : ""}
                  </p>
                  <button
                    type="button"
                    className="mt-4 w-full rounded-lg border border-white/20 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    Оформить
                  </button>
                </div>
              ))
            : subscriptionCatalogFallback.punch.map((plan) => (
                <div
                  key={plan.key}
                  className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50"
                >
                  <h3 className="font-semibold text-white">{plan.name}</h3>
                  <p className="mt-1 text-2xl font-bold text-[#003F93]">{formatPrice(plan.priceRub)}</p>
                  <p className="mt-1 text-sm text-gray-400">{plan.desc}</p>
                  <button
                    type="button"
                    className="mt-4 w-full rounded-lg border border-white/20 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    Оформить
                  </button>
                </div>
              ))}
        </div>
      </section>
    </div>
  );
}
