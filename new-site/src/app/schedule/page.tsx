"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, MapPin, Users } from "lucide-react";
import { scheduleSlotDisplay } from "@/lib/scheduleSlotFromApi";
import { useAuth } from "@/lib/ws-api";

type SlotRow = {
  slotId: number;
  startsAt: string;
  time: string;
  duration: string;
  workout: string;
  trainer: string;
  room: string;
  spots: number;
};

function atNoonLocal(d: Date): Date {
  const x = new Date(d);
  x.setHours(12, 0, 0, 0);
  return x;
}

export default function SchedulePage() {
  const api = useAuth();
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [rows, setRows] = useState<SlotRow[]>([]);
  const [loadState, setLoadState] = useState<"idle" | "loading" | "error">("idle");

  const dateLabel = useMemo(
    () =>
      selectedDate.toLocaleDateString("ru-RU", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    [selectedDate],
  );

  const shiftDay = useCallback((delta: number) => {
    setSelectedDate((d) => {
      const n = new Date(d);
      n.setDate(n.getDate() + delta);
      return n;
    });
  }, []);

  useEffect(() => {
    if (!api) return;
    let alive = true;
    setLoadState("loading");

    void (async () => {
      try {
        const [types, rooms, trainers, schedule] = await Promise.all([
          api.workoutTypeGetAll({}),
          api.roomGetAll({}),
          api.trainerGetAll({ Limit: 200 }),
          api.scheduleSlotQuery({ Date: atNoonLocal(selectedDate) }),
        ]);
        if (!alive) return;

        const typeById = new Map<number, string>(
          (types.WorkoutTypes ?? []).map((t) => [Number(t.Id), String(t.Name)]),
        );
        const typeDurationById = new Map<number, number>(
          (types.WorkoutTypes ?? []).map((t) => [Number(t.Id), Number(t.Duration ?? 0)]),
        );
        const durationFor = (wid: number) => {
          const d = typeDurationById.get(wid);
          return d != null && d > 0 ? d : 60;
        };
        const roomById = new Map<number, string>(
          (rooms.Rooms ?? []).map((r) => [Number(r.Id), String(r.Name)]),
        );
        const trainerById = new Map<number, string>(
          (trainers.Trainers ?? []).map((t) => [Number(t.Id), String(t.Name)]),
        );

        const mapped: SlotRow[] = (schedule.Slots ?? []).map((s) => {
          const { time, durationLabel, startsAtIso, spots } = scheduleSlotDisplay(
            s,
            selectedDate,
            durationFor,
          );
          const wid = Number(s.WorkoutTypeId);
          const rid = s.RoomId != null ? Number(s.RoomId) : 0;
          const tid = s.TrainerId != null ? Number(s.TrainerId) : 0;

          return {
            slotId: Number(s.Id),
            startsAt: startsAtIso,
            time,
            duration: durationLabel,
            workout: typeById.get(wid) ?? `Тип #${wid}`,
            room: rid ? roomById.get(rid) ?? `Зал #${rid}` : "Зал",
            trainer: tid ? trainerById.get(tid) ?? `Тренер #${tid}` : "Тренер",
            spots,
          };
        });

        mapped.sort(
          (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
        );
        setRows(mapped);
        setLoadState("idle");
      } catch {
        if (!alive) return;
        setRows([]);
        setLoadState("error");
      }
    })();

    return () => {
      alive = false;
    };
  }, [api, selectedDate]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-28 md:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-white">Расписание</h1>
      <p className="mt-2 text-white/70">
        Групповые занятия на выбранный день. Данные с сервера (Фаза 1: чтение).
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => shiftDay(-1)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white hover:bg-white/10"
          aria-label="Предыдущий день"
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setSelectedDate(new Date())}
          className="rounded-xl border border-[#003F93]/40 bg-[#003F93]/15 px-4 py-2 text-sm font-medium text-white hover:bg-[#003F93]/25"
        >
          Сегодня
        </button>
        <button
          type="button"
          onClick={() => shiftDay(1)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white hover:bg-white/10"
          aria-label="Следующий день"
        >
          <ChevronRight className="size-4" />
        </button>
        <span className="text-sm capitalize text-white/90">{dateLabel}</span>
      </div>

      {!api ? (
        <p className="mt-8 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Подключение к серверу… Как только WebSocket будет OPEN, расписание загрузится автоматически.
        </p>
      ) : null}

      {loadState === "loading" ? (
        <p className="mt-8 text-white/60">Загрузка…</p>
      ) : null}

      {loadState === "error" ? (
        <p className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          Не удалось загрузить расписание. Проверьте процесс{" "}
          <code className="rounded bg-black/30 px-1">SportMax.Client.ScheduleSlot.Query</code> и сеть.
        </p>
      ) : null}

      {api && loadState === "idle" && rows.length === 0 ? (
        <p className="mt-8 text-white/60">На этот день занятий нет.</p>
      ) : null}

      {rows.length > 0 ? (
        <ul className="mt-8 space-y-3">
          {rows.map((r) => (
            <li
              key={r.slotId}
              className="rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-[#003F93]/40"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-lg font-semibold text-white">{r.workout}</div>
                <div className="flex items-center gap-2 font-mono text-sm text-[#055ED5]">
                  <Clock className="size-4 shrink-0" />
                  {r.time}
                  {r.duration ? <span className="text-white/50">· {r.duration}</span> : null}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75">
                <span className="inline-flex items-center gap-2">
                  <Users className="size-4 text-white/40" />
                  {r.trainer}
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="size-4 text-white/40" />
                  {r.room}
                </span>
                <span className="text-white/50">Свободно мест: {r.spots}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  );
}
