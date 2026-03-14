"use client";

import { Calendar, Clock, TrendingUp } from "lucide-react";

const visits = [
  { date: "13.03.2025", time: "10:30", type: "Функциональный тренинг" },
  { date: "11.03.2025", time: "19:30", type: "Стретчинг" },
  { date: "09.03.2025", time: "18:00", type: "HIIT" },
  { date: "07.03.2025", time: "12:00", type: "Пилатес" },
  { date: "05.03.2025", time: "09:00", type: "Йога" },
  { date: "02.03.2025", time: "10:30", type: "Функциональный тренинг" },
  { date: "28.02.2025", time: "19:00", type: "Йога" },
  { date: "25.02.2025", time: "18:00", type: "HIIT" },
];

export default function VisitsPage() {
  const thisMonth = 12;
  const lastMonth = 9;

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
              <p className="text-2xl font-bold text-white">{thisMonth}</p>
              <p className="text-sm text-gray-400">посещений в марте</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#003F93]/20 p-3">
              <Calendar className="size-6 text-[#003F93]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">48</p>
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
