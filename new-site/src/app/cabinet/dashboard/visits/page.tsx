"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, Clock, TrendingUp } from "lucide-react";
import { useApi } from "@/lib/ws-api";

function formatRuDate(d: Date): string {
  return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
}
function formatTime(d: Date): string {
  return d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

export default function VisitsPage() {
  const api = useApi();
  const [stats, setStats] = useState<{ ThisMonth: number; Total: number } | null>(null);
  const [visits, setVisits] = useState<{ date: string; time: string; type: string }[]>([]);

  const monthLabel = useMemo(() => {
    const m = new Date().toLocaleDateString("ru-RU", { month: "long" });
    return m;
  }, []);

  useEffect(() => {
    if (!api) return;

    let alive = true;
    (async () => {
      const [s, q] = await Promise.all([api.userVisitStatsGet(), api.userVisitQuery()]);
      if (!alive) return;

      setStats(s);
      const serverVisits = (q?.Visits ?? []).map((v) => {
        const visitDateIso = v.Date;
        const dt = new Date(visitDateIso);
        return {
          date: isNaN(dt.getTime()) ? String(visitDateIso) : formatRuDate(dt),
          time: isNaN(dt.getTime()) ? "" : formatTime(dt),
          type: v.Type ? String(v.Type) : "Посещение",
        };
      });
      setVisits(serverVisits);
    })().catch(() => {
      // ignore (empty state)
    });

    return () => {
      alive = false;
    };
  }, [api]);

  return (
    <div className="p-4 pb-20 lg:p-8">
      <h1 className="mb-6 text-2xl font-bold text-white sm:text-3xl">
        Мои посещения
      </h1>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/20 p-3">
              <TrendingUp className="size-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats?.ThisMonth ?? "—"}</p>
              <p className="text-sm text-gray-400">посещений в {monthLabel}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#003F93]/20 p-3">
              <Calendar className="size-6 text-[#003F93]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats?.Total ?? "—"}</p>
              <p className="text-sm text-gray-400">всего посещений</p>
            </div>
          </div>
        </div>
      </div>

      {/* History */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-white">История посещений</h2>
        <div className="space-y-3">
          {visits.map((v) => (
            <div
              key={`${v.date}-${v.time}`}
              className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/5 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="flex shrink-0 items-center justify-center rounded-lg bg-[#003F93]/20 px-4 py-2">
                  <Calendar className="size-5 text-[#003F93]" />
                </div>
                <div>
                  <p className="font-medium text-white">{v.type}</p>
                  <div className="mt-1 flex items-center gap-2 text-sm text-gray-400">
                    <span>{v.date}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-4" />
                      {v.time}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
