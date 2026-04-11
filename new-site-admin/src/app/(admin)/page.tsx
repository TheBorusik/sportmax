import type { CSSProperties } from "react";
import { heroMetrics } from "@/data/metrics";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="page__main grid w-full max-w-none grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        {heroMetrics.map((card) => (
          <article
            key={card.id}
            className="admin-metric-card relative flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg"
            style={
              {
                ["--card-bg" as string]: card.gradient,
                ["--badge-bg" as string]: card.badgeGradient,
              } as CSSProperties
            }
          >
            <div
              className="pointer-events-none absolute inset-[3%_2%] -z-10 rounded-[18px] opacity-90 mix-blend-multiply dark:mix-blend-screen"
              style={{ background: "var(--card-bg)" }}
            />
            <header className="flex items-center justify-between text-xs font-medium opacity-75">
              <span>{card.caption}</span>
              <span
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold"
                style={{ background: "var(--badge-bg)" }}
              >
                {card.badge}
              </span>
            </header>
            <div className="flex flex-col gap-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold">{card.primary.value}</span>
                {card.primary.suffix ? (
                  <span className="text-lg font-bold opacity-80">{card.primary.suffix}</span>
                ) : null}
              </div>
              {card.primary.caption ? (
                <span className="text-sm opacity-75">{card.primary.caption}</span>
              ) : null}
              <div className="flex flex-col gap-1 text-sm font-semibold opacity-90">
                {card.secondary.value ? <span>{card.secondary.value}</span> : null}
                {card.secondary.caption ? (
                  <span className="text-xs font-medium underline decoration-white/25">
                    {card.secondary.caption}
                  </span>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
