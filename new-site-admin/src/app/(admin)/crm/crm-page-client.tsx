"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import { crmFunnelOptions, crmStages, type CrmStage } from "@/data/crm";

export function CrmPageClient() {
  const [pipeline, setPipeline] = useState(crmFunnelOptions[0]?.id ?? "");
  const [stages, setStages] = useState<CrmStage[]>(() =>
    crmStages.map((s) => ({ ...s, deals: s.deals.map((d) => ({ ...d })) }))
  );
  const [drag, setDrag] = useState<{ dealId: string; from: string; idx: number } | null>(null);
  const [dragOverStageId, setDragOverStageId] = useState<string | null>(null);

  function onDrop(targetId: string) {
    if (!drag) return;
    if (drag.from === targetId) {
      setDrag(null);
      setDragOverStageId(null);
      return;
    }
    setStages((prev) => {
      const next = prev.map((s) => ({ ...s, deals: [...s.deals] }));
      const from = next.find((s) => s.id === drag.from);
      const to = next.find((s) => s.id === targetId);
      if (!from || !to) return prev;
      const [deal] = from.deals.splice(drag.idx, 1);
      if (!deal) return prev;
      to.deals.push(deal);
      from.count = from.deals.length;
      to.count = to.deals.length;
      return next;
    });
    setDrag(null);
    setDragOverStageId(null);
  }

  return (
    <div className="page__main flex w-full max-w-none flex-col gap-6 pb-10">
      {/* Шапка как в Nuxt crm.vue */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg backdrop-blur-md lg:flex-nowrap">
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="text-2xl font-semibold text-white">Воронки</h1>
          <div className="flex flex-wrap items-center gap-2 text-white/70">
            <label htmlFor="crm-pipeline" className="text-sm">
              Текущая воронка:
            </label>
            <select
              id="crm-pipeline"
              className="rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-sm text-gray-100 focus:border-[#7ab0ff] focus:outline-none"
              value={pipeline}
              onChange={(e) => setPipeline(e.target.value)}
            >
              {crmFunnelOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/20"
            onClick={() => alert("Фильтр (мок)")}
          >
            <span className="text-base" aria-hidden>
              🔍
            </span>
            Фильтр
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/20"
            onClick={() => alert("Настройки воронки (мок)")}
          >
            <span className="text-base" aria-hidden>
              ⚙️
            </span>
            Настроить
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl border border-transparent bg-[#003F93] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#055ED5]"
            onClick={() => alert("Новая сделка (мок)")}
          >
            <span className="text-base" aria-hidden>
              ＋
            </span>
            Новая сделка
          </button>
        </div>
      </header>

      {/* Канбан: колонки тянутся по ширине, минимум ~15rem; на узком экране — горизонтальный скролл */}
      <section className="flex w-full min-w-0 overflow-x-auto pb-4">
        {stages.map((stage, stageIndex) => (
          <div key={stage.id} className="flex min-w-[240px] flex-1">
            <div
              className={`flex min-w-0 flex-1 flex-col gap-4 px-1 ${
                dragOverStageId === stage.id ? "rounded-2xl bg-[#6366f1]/10 p-1" : ""
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
              }}
              onDragEnter={(e) => {
                e.preventDefault();
                setDragOverStageId(stage.id);
              }}
              onDragLeave={(e) => {
                const next = e.relatedTarget as Node | null;
                if (next && e.currentTarget.contains(next)) return;
                setDragOverStageId(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                onDrop(stage.id);
              }}
            >
              <header
                className="rounded-2xl border border-white/10 bg-white/10 p-4 text-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
                style={
                  {
                    borderTopWidth: 3,
                    borderTopColor: stage.color,
                    ["--accent-color" as string]: stage.color,
                  } as CSSProperties
                }
              >
                <div className="flex items-center justify-between text-sm font-semibold tracking-wide">
                  <span className="uppercase">{stage.name}</span>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">#{stage.count}</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-lg font-semibold">
                  <span style={{ color: stage.color }}>{stage.total}</span>
                  <button
                    type="button"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/30 bg-white/15 text-sm text-white/80 transition hover:bg-white/25"
                    title="Добавить сделку"
                    onClick={() => alert("Новая сделка в колонке (мок)")}
                  >
                    ＋
                  </button>
                </div>
              </header>

              <div
                className="flex flex-col gap-3 overflow-y-auto pr-1"
                style={{ maxHeight: "calc(100vh - 240px)" }}
              >
                {drag && dragOverStageId === stage.id ? (
                  <div
                    className="flex animate-pulse items-center gap-2 py-4"
                    style={{ ["--accent-color" as string]: stage.color } as CSSProperties}
                  >
                    <div
                      className="h-0.5 flex-1"
                      style={{
                        background: `linear-gradient(to right, transparent, ${stage.color}, transparent)`,
                      }}
                    />
                    <span
                      className="whitespace-nowrap text-xs font-medium uppercase tracking-wide"
                      style={{ color: stage.color }}
                    >
                      Отпустите, чтобы переместить сюда
                    </span>
                    <div
                      className="h-0.5 flex-1"
                      style={{
                        background: `linear-gradient(to right, transparent, ${stage.color}, transparent)`,
                      }}
                    />
                  </div>
                ) : null}

                {stage.deals.map((deal, di) => (
                  <article
                    key={deal.id}
                    draggable
                    onDragStart={() => setDrag({ dealId: deal.id, from: stage.id, idx: di })}
                    onDragEnd={() => {
                      setDrag(null);
                      setDragOverStageId(null);
                    }}
                    className={`flex cursor-grab flex-col gap-3 rounded-2xl border border-white/15 p-4 text-sm text-white transition-all active:cursor-grabbing ${
                      drag?.dealId === deal.id ? "opacity-50" : ""
                    } hover:border-white/30 hover:shadow-lg`}
                  >
                    <header className="flex items-start justify-between gap-2 font-semibold">
                      <h3 className="min-w-0 flex-1 leading-snug">{deal.title}</h3>
                      <span className="shrink-0 text-xs font-medium text-white/60">{deal.budget}</span>
                    </header>
                    <div className="space-y-2 text-white/80">
                      <div className="text-sm font-semibold text-white">{deal.contact}</div>
                      <div className="flex flex-wrap gap-3 text-xs text-white/50">
                        <span>{deal.updatedAt}</span>
                        {deal.source ? <span>{deal.source}</span> : null}
                      </div>
                      {deal.status ? (
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                            deal.statusTone === "success"
                              ? "bg-emerald-500/20 text-emerald-200"
                              : deal.statusTone === "warning"
                                ? "bg-amber-500/20 text-amber-200"
                                : deal.statusTone === "danger"
                                  ? "bg-rose-500/20 text-rose-200"
                                  : "bg-white/10 text-gray-200"
                          }`}
                        >
                          {deal.status}
                        </span>
                      ) : null}
                    </div>
                    <footer className="flex items-center gap-2 border-t border-white/10 pt-2">
                      {(["📞", "💬", "📧", "🗒️"] as const).map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white/70 transition hover:bg-white/20"
                        >
                          <span aria-hidden>{icon}</span>
                        </button>
                      ))}
                    </footer>
                  </article>
                ))}

                {stage.deals.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/5 py-6 text-sm text-white/60">
                    <span>Пока нет сделок</span>
                    <button
                      type="button"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/30 bg-white/15 text-sm text-white/80 transition hover:bg-white/25"
                    >
                      ＋
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            {stageIndex < stages.length - 1 ? (
              <div
                className="mx-3 w-px shrink-0 self-stretch bg-gradient-to-b from-transparent via-white/20 to-transparent sm:mx-4"
                style={{ minHeight: "calc(100vh - 240px)" }}
                aria-hidden
              />
            ) : null}
          </div>
        ))}
      </section>
    </div>
  );
}
