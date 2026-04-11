"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { initialFinanceTransactions, type FinanceTransaction } from "@/data/finance-mock";

function FilterFunnelIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 4h16l-6 8v6l-4 2v-8Z" />
    </svg>
  );
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m7 8 3 3 3-3" />
    </svg>
  );
}

const glass = "rounded-2xl border border-white/10 bg-white/5 shadow-lg backdrop-blur-md";

const STAT_GRADIENTS = {
  income: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  expense: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  profit: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  balance: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
} as const;

export function FinancePageClient() {
  const [transactions, setTransactions] = useState<FinanceTransaction[]>(initialFinanceTransactions);
  const [period, setPeriod] = useState<"today" | "week" | "month" | "year" | "all">("month");
  const [type, setType] = useState<"all" | "income" | "expense">("all");
  const [periodOpen, setPeriodOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const periodRef = useRef<HTMLDivElement>(null);
  const typeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const t = e.target as Node;
      if (periodRef.current && !periodRef.current.contains(t)) setPeriodOpen(false);
      if (typeRef.current && !typeRef.current.contains(t)) setTypeOpen(false);
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const periodLabel: Record<string, string> = {
    today: "Сегодня",
    week: "Эта неделя",
    month: "Этот месяц",
    year: "Этот год",
    all: "Все время",
  };

  const typeFilterLabel: Record<string, string> = {
    all: "Все операции",
    income: "Только доходы",
    expense: "Только расходы",
  };

  const filtered = useMemo(() => {
    let r = transactions;
    if (type !== "all") r = r.filter((t) => t.type === type);
    // Как во Vue: фильтр по дате только для «Сегодня»
    if (period === "today") {
      const today = new Date().toISOString().split("T")[0];
      r = r.filter((t) => t.date === today);
    }
    return [...r].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, type, period]);

  const totalIncome = filtered.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = filtered.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const totalProfit = totalIncome - totalExpense;
  const balance = transactions.reduce((b, t) => b + (t.type === "income" ? t.amount : -t.amount), 0);

  function fmt(n: number) {
    return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(n);
  }

  function formatDate(dateString: string): string {
    const d = new Date(dateString);
    return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
  }

  function del(id: number) {
    if (!confirm("Вы уверены, что хотите удалить эту транзакцию?")) return;
    setTransactions((t) => t.filter((x) => x.id !== id));
  }

  function editTransaction(t: FinanceTransaction) {
    alert(`Редактирование (мок): ${t.description}`);
  }

  const periodSubtitle = `За ${periodLabel[period] ?? period}`;
  const profitClass = totalProfit < 0 ? "text-red-100" : "text-white";
  const balanceClass = balance < 0 ? "text-red-100" : "text-white";

  return (
    <div className="page__main flex w-full max-w-none flex-col gap-6 pb-10">
      {/* Карточки статистики — как finance.vue */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div
          className="relative overflow-hidden rounded-xl p-6 text-white shadow-lg"
          style={{ background: STAT_GRADIENTS.income } as CSSProperties}
        >
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-white/80">Доходы</span>
            <span className="rounded bg-white/20 px-2 py-1 text-xs font-medium text-white">+12%</span>
          </div>
          <div className="mb-2 text-3xl font-bold">{fmt(totalIncome)}</div>
          <div className="text-sm text-white/60">{periodSubtitle}</div>
        </div>

        <div
          className="relative overflow-hidden rounded-xl p-6 text-white shadow-lg"
          style={{ background: STAT_GRADIENTS.expense } as CSSProperties}
        >
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-white/80">Расходы</span>
            <span className="rounded bg-red-500/30 px-2 py-1 text-xs font-medium text-red-100">-5%</span>
          </div>
          <div className="mb-2 text-3xl font-bold">{fmt(totalExpense)}</div>
          <div className="text-sm text-white/60">{periodSubtitle}</div>
        </div>

        <div
          className="relative overflow-hidden rounded-xl p-6 text-white shadow-lg"
          style={{ background: STAT_GRADIENTS.profit } as CSSProperties}
        >
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-white/80">Прибыль</span>
            <span
              className={
                totalProfit < 0
                  ? "rounded bg-red-500/30 px-2 py-1 text-xs font-medium text-red-100"
                  : "rounded bg-green-500/30 px-2 py-1 text-xs font-medium text-green-100"
              }
            >
              {totalProfit < 0 ? "-18%" : "+18%"}
            </span>
          </div>
          <div className={`mb-2 text-3xl font-bold ${profitClass}`}>{fmt(totalProfit)}</div>
          <div className="text-sm text-white/60">{periodSubtitle}</div>
        </div>

        <div
          className="relative overflow-hidden rounded-xl p-6 text-white shadow-lg"
          style={{ background: STAT_GRADIENTS.balance } as CSSProperties}
        >
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-white/80">Баланс</span>
          </div>
          <div className={`mb-2 text-3xl font-bold ${balanceClass}`}>{fmt(balance)}</div>
          <div className="text-sm text-white/60">Текущий баланс</div>
        </div>
      </div>

      {/* Панель фильтров */}
      <div className={`${glass} p-1`}>
        <div className="flex flex-wrap items-center justify-between gap-4 p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative" ref={periodRef}>
              <button
                type="button"
                className={`flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/20 ${
                  periodOpen ? "ring-1 ring-white/30" : ""
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  setPeriodOpen((o) => !o);
                  setTypeOpen(false);
                }}
              >
                <FilterFunnelIcon className="size-4 shrink-0 opacity-90" />
                <span>{periodLabel[period]}</span>
                <ChevronDown className="ml-1 size-4 shrink-0 opacity-80" />
              </button>
              <div
                className={`absolute left-0 top-full z-20 mt-2 min-w-[180px] overflow-hidden rounded-lg border border-white/20 bg-[#1a1b24]/95 shadow-lg backdrop-blur-md transition-all ${
                  periodOpen ? "visible opacity-100" : "invisible opacity-0"
                }`}
              >
                {(["today", "week", "month", "year", "all"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`block w-full px-4 py-2 text-left text-sm text-white transition hover:bg-white/10 ${
                      period === p ? "bg-white/20" : ""
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPeriod(p);
                      setPeriodOpen(false);
                    }}
                  >
                    {periodLabel[p]}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative" ref={typeRef}>
              <button
                type="button"
                className={`flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/20 ${
                  typeOpen ? "ring-1 ring-white/30" : ""
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  setTypeOpen((o) => !o);
                  setPeriodOpen(false);
                }}
              >
                <FilterFunnelIcon className="size-4 shrink-0 opacity-90" />
                <span>{typeFilterLabel[type]}</span>
                <ChevronDown className="ml-1 size-4 shrink-0 opacity-80" />
              </button>
              <div
                className={`absolute left-0 top-full z-20 mt-2 min-w-[180px] overflow-hidden rounded-lg border border-white/20 bg-[#1a1b24]/95 shadow-lg backdrop-blur-md transition-all ${
                  typeOpen ? "visible opacity-100" : "invisible opacity-0"
                }`}
              >
                {(["all", "income", "expense"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`block w-full px-4 py-2 text-left text-sm text-white transition hover:bg-white/10 ${
                      type === t ? "bg-white/20" : ""
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setType(t);
                      setTypeOpen(false);
                    }}
                  >
                    {typeFilterLabel[t]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              title="Добавить доход"
              className="rounded-lg bg-white/10 p-2 text-white transition hover:bg-white/20"
              onClick={() => alert("Добавить доход (мок)")}
            >
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              title="Добавить расход"
              className="rounded-lg bg-white/10 p-2 text-white transition hover:bg-white/20"
              onClick={() => alert("Добавить расход (мок)")}
            >
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M5 12h14" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              title="Экспорт"
              className="rounded-lg bg-white/10 p-2 text-white transition hover:bg-white/20"
              onClick={() => alert("Экспорт (мок)")}
            >
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M12 3v12m0 0-4-4m4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5 21h14" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Таблица */}
      <div className={`${glass} overflow-hidden p-3`}>
        <div className="overflow-x-auto">
          <div className="min-w-[860px]">
        <div className="grid grid-cols-[minmax(88px,0.9fr)_minmax(100px,1fr)_minmax(140px,1.4fr)_minmax(100px,1.1fr)_minmax(100px,0.9fr)_auto] gap-3 border-b border-white/20 bg-white/10 px-4 py-3 text-sm font-medium text-white/80 sm:gap-4">
          <div>Дата</div>
          <div>Категория</div>
          <div>Описание</div>
          <div>Клиент</div>
          <div>Сумма</div>
          <div>Действия</div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <div className="mb-4 text-6xl" aria-hidden>
              💰
            </div>
            <p className="text-white/60">Нет транзакций за выбранный период</p>
          </div>
        ) : (
          filtered.map((t) => (
            <div
              key={t.id}
              className="grid grid-cols-[minmax(88px,0.9fr)_minmax(100px,1fr)_minmax(140px,1.4fr)_minmax(100px,1.1fr)_minmax(100px,0.9fr)_auto] items-center gap-3 border-b border-white/10 px-4 py-3 text-sm transition hover:bg-white/5 sm:gap-4"
            >
              <div className="text-white/80">{formatDate(t.date)}</div>
              <div>
                <span className="inline-block rounded bg-white/10 px-2 py-1 text-xs text-white/80">{t.category}</span>
              </div>
              <div className="min-w-0 text-white/80">{t.description}</div>
              <div className="min-w-0 font-medium text-white">
                {t.clientId ? (
                  <Link href={`/clients/${t.clientId}?from=finance`} className="hover:underline">
                    {t.clientName ?? "—"}
                  </Link>
                ) : (
                  "—"
                )}
              </div>
              <div>
                <span className={t.type === "income" ? "font-medium text-green-400" : "font-medium text-red-400"}>
                  {t.type === "income" ? "+" : "-"}
                  {fmt(t.amount)}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="rounded bg-white/10 p-1.5 text-white transition hover:bg-white/20"
                  title="Редактировать"
                  onClick={() => editTransaction(t)}
                >
                  ✏️
                </button>
                <button
                  type="button"
                  className="rounded bg-white/10 p-1.5 text-white transition hover:bg-white/20"
                  title="Удалить"
                  onClick={() => del(t.id)}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
          </div>
        </div>
      </div>
    </div>
  );
}
