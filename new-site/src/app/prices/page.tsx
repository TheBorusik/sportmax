"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/ws-api";
import type { SubscriptionPlan, SubscriptionPlanType } from "@/lib/ws-api-models";

const DEFAULT_PLAN_TYPES: SubscriptionPlanType[] = ["daytime", "full", "punch"];

const TYPE_LABEL: Record<string, string> = {
  daytime: "Дневной — до 17:00",
  full: "Полный день",
  punch: "Разовые посещения",
};

export default function PricesPage() {
  const api = useAuth();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loadState, setLoadState] = useState<"idle" | "loading" | "error">("idle");

  useEffect(() => {
    if (!api) return;
    let alive = true;
    setLoadState("loading");

    void (async () => {
      try {
        const { Plans } = await api.subscriptionPlanQuery({ Types: DEFAULT_PLAN_TYPES });
        if (!alive) return;
        setPlans(Plans);
        setLoadState("idle");
      } catch {
        if (!alive) return;
        setPlans([]);
        setLoadState("error");
      }
    })();

    return () => {
      alive = false;
    };
  }, [api]);

  const byType = useMemo(() => {
    const map = new Map<string, SubscriptionPlan[]>();
    for (const p of plans) {
      const k = p.Type || "other";
      const arr = map.get(k) ?? [];
      arr.push(p);
      map.set(k, arr);
    }
    return map;
  }, [plans]);

  const formatPrice = (p: number) => `${new Intl.NumberFormat("ru-RU").format(p)} ₽`;

  const sections = ["daytime", "full", "punch"] as const;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-28 md:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-white">Цены и абонементы</h1>
      <p className="mt-2 text-white/70">
        Каталог тарифов с сервера (Фаза 1:{" "}
        <code className="rounded bg-white/10 px-1">SubscriptionPlan.Query</code>
        ).
      </p>

      {!api ? (
        <p className="mt-8 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Подключение к серверу… После OPEN список тарифов подгрузится автоматически.
        </p>
      ) : null}

      {loadState === "loading" ? <p className="mt-8 text-white/60">Загрузка…</p> : null}

      {loadState === "error" ? (
        <p className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          Не удалось загрузить тарифы. Проверьте процесс{" "}
          <code className="rounded bg-black/30 px-1">SportMax.Client.SubscriptionPlan.Query</code>.
        </p>
      ) : null}

      {api && loadState === "idle" && plans.length === 0 ? (
        <p className="mt-8 text-white/60">Пока нет опубликованных тарифов.</p>
      ) : null}

      <div className="mt-10 space-y-12">
        {sections.map((typeKey) => {
          const list = byType.get(typeKey) ?? [];
          if (list.length === 0) return null;
          const title = TYPE_LABEL[typeKey] ?? typeKey;
          return (
            <section key={typeKey}>
              <h2 className="mb-4 text-xl font-bold text-white">{title}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((plan) => (
                  <div
                    key={plan.Id}
                    className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50"
                  >
                    <h3 className="font-semibold text-white">{plan.Name}</h3>
                    <p className="mt-2 text-2xl font-bold text-[#003F93]">{formatPrice(plan.Price)}</p>
                    {plan.DurationDays != null ? (
                      <p className="mt-1 text-sm text-white/50">{plan.DurationDays} дн.</p>
                    ) : null}
                    <Link
                      href="/cabinet/dashboard/subscription"
                      className="mt-4 block w-full rounded-lg bg-[#003F93] py-2 text-center text-sm font-medium text-white transition hover:bg-[#055ED5]"
                    >
                      В личный кабинет
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
