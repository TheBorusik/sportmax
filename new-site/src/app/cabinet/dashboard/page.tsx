"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { scheduleSlotDisplay } from "@/lib/scheduleSlotFromApi";
import { dashboardPromoFallback, dashboardSchedulePreviewFallback } from "@/lib/cabinetUi";
import { useApi } from "@/lib/ws-api";
import type { SubscriptionPlan } from "@/lib/ws-api-models";
import {
  Calendar,
  CreditCard,
  Zap,
  ChevronRight,
  Clock,
  MapPin,
  Users,
  MessageCircle,
  QrCode,
  Dumbbell,
  BookOpen,
  ShoppingBag,
} from "lucide-react";

const weekDays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const currentDay = new Date().getDay();
const adjustedDay = currentDay === 0 ? 6 : currentDay - 1;

type ScheduleRow = {
  slotId: number;
  time: string;
  duration: string;
  name: string;
  trainer: string;
  room: string;
  booked: boolean;
};

export default function CabinetDashboardPage() {
  const api = useApi();
  const [displayName, setDisplayName] = useState<string>("");
  const [promo, setPromo] = useState<{ slug: string; title: string; desc: string }[]>([]);
  const [planName, setPlanName] = useState<string>("");
  const [planUntil, setPlanUntil] = useState<string>("");
  const [visitsMonth, setVisitsMonth] = useState<number | null>(null);
  const [visitsTotal, setVisitsTotal] = useState<number | null>(null);
  const [bookingsCount, setBookingsCount] = useState<number | null>(null);
  const [schedulePreview, setSchedulePreview] = useState<ScheduleRow[]>([]);

  useEffect(() => {
    if (!api) return;
    let alive = true;

    api
      .promoGetAll()
      .then((r) => {
        if (!alive) return;
        const items = (r?.Promos ?? [])
          .map((p) => ({
            slug: String(p.Slug),
            title: String(p.Title),
            desc: String(p.Description ?? ""),
          }))
          .filter((x) => x.slug && x.title);
        if (items.length) {
          setPromo(items);
        }
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, [api]);

  useEffect(() => {
    if (!api) return;
    let alive = true;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(today);
    todayEnd.setHours(23, 59, 59, 999);
    const bookTo = new Date(today);
    bookTo.setDate(bookTo.getDate() + 30);

    void (async () => {
      try {
        const [
          profRes,
          vsRes,
          subRes,
          plansRes,
          bookRes,
          schedRes,
          wtRes,
          roomsRes,
          trainersRes,
        ] = await Promise.all([
          api.userProfileGet(),
          api.userVisitStatsGet(),
          api.userSubscriptionCurrentGet(),
          api.subscriptionPlanGetAll({}),
          api.userBookingQuery({
            From: today,
            To: bookTo,
            Limit: 200,
          }),
          api.scheduleSlotQuery({ Date: today }),
          api.workoutTypeGetAll(),
          api.roomGetAll(),
          api.trainerGetAll({ Limit: 100 }),
        ]);

        if (!alive) return;

        const name = profRes?.User?.Name?.trim() || "Участник";
        setDisplayName(name);

        setVisitsMonth(typeof vsRes?.ThisMonth === "number" ? vsRes.ThisMonth : null);
        setVisitsTotal(typeof vsRes?.Total === "number" ? vsRes.Total : null);

        const bookings = bookRes?.Bookings ?? [];
        setBookingsCount(bookings.length);

        const sub = subRes?.Subscription;
        const plans: SubscriptionPlan[] = plansRes.Plans;
        const plan = sub?.PlanId != null ? plans.find((p) => Number(p.Id) === Number(sub.PlanId)) : undefined;
        setPlanName(plan?.Name ?? (sub ? "Абонемент" : "—"));
        if (sub?.EndDate) {
          setPlanUntil(new Date(sub.EndDate).toLocaleDateString("ru-RU"));
        } else {
          setPlanUntil("—");
        }

        const typeById = new Map((wtRes?.WorkoutTypes ?? []).map((w) => [Number(w.Id), String(w.Name)]));
        const typeDurationById = new Map<number, number>(
          (wtRes?.WorkoutTypes ?? []).map((w) => [Number(w.Id), Number(w.Duration ?? 0)]),
        );
        const durationFor = (wid: number) => {
          const d = typeDurationById.get(wid);
          return d != null && d > 0 ? d : 60;
        };
        const roomById = new Map((roomsRes?.Rooms ?? []).map((r) => [Number(r.Id), String(r.Name)]));
        const trainerById = new Map((trainersRes?.Trainers ?? []).map((t) => [Number(t.Id), String(t.Name)]));

        const slotIdsBooked = new Set(
          bookings.map((b) => Number(b.SlotId)).filter((id) => id > 0),
        );

        const enriched = (schedRes?.Slots ?? []).map((s) => {
          const { time, durationLabel, startsAtIso } = scheduleSlotDisplay(s, today, durationFor);
          const nameW =
            typeById.get(Number(s.WorkoutTypeId)) ?? `Тип #${String(s.WorkoutTypeId)}`;
          const room =
            roomById.get(Number(s.RoomId ?? 0)) ?? (s.RoomId ? `Зал #${String(s.RoomId)}` : "Зал");
          const tid = s.TrainerId != null ? Number(s.TrainerId) : 0;
          const trainer = tid
            ? trainerById.get(tid) ?? `Тренер #${String(s.TrainerId)}`
            : "Тренер";
          return {
            startsAtIso,
            row: {
              slotId: Number(s.Id),
              time,
              duration: durationLabel,
              name: nameW,
              trainer,
              room,
              booked: slotIdsBooked.has(Number(s.Id)),
            } satisfies ScheduleRow,
          };
        });
        enriched.sort(
          (a, b) => new Date(a.startsAtIso).getTime() - new Date(b.startsAtIso).getTime(),
        );
        setSchedulePreview(enriched.slice(0, 3).map((e) => e.row));
      } catch {
        if (!alive) return;
      }
    })();

    return () => {
      alive = false;
    };
  }, [api]);

  const visitsMonthLabel = useMemo(
    () => (visitsMonth !== null ? String(visitsMonth) : "—"),
    [visitsMonth],
  );
  const visitsTotalLabel = useMemo(
    () => (visitsTotal !== null ? String(visitsTotal) : "—"),
    [visitsTotal],
  );
  const bookingsLabel = useMemo(
    () => (bookingsCount !== null ? String(bookingsCount) : "—"),
    [bookingsCount],
  );

  const promoStrip = promo.length > 0 ? promo : [...dashboardPromoFallback];
  const scheduleRows =
    schedulePreview.length > 0
      ? schedulePreview
      : dashboardSchedulePreviewFallback.map((w, i) => ({
          slotId: -i - 1,
          time: w.time,
          duration: w.duration,
          name: w.name,
          trainer: w.trainer,
          room: w.room,
          booked: w.booked,
        }));

  return (
    <div className="min-w-0 p-4 pb-20 lg:p-8">
      {/* Welcome */}
      <div className="mb-6 min-w-0">
        <h1 className="break-words text-2xl font-bold text-white sm:text-3xl">
          Добро пожаловать, {displayName || "Участник"}!
        </h1>
        <p className="mt-1 break-words text-gray-400">
          Управляйте своим абонементом и тренировками
        </p>
      </div>

      {/* Promo cards — горизонтальная лента */}
      <div className="-mx-4 mb-6 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden">
        {promoStrip.map((card) => (
          <Link
            key={card.slug}
            href={`/cabinet/dashboard/promo/${card.slug}`}
            className="flex h-28 w-56 shrink-0 flex-col justify-between rounded-xl p-4 transition active:scale-[0.98] sm:h-32 sm:w-64"
            style={{ background: `linear-gradient(135deg, #003F93 0%, #055ED5 100%)` }}
          >
            <p className="break-words text-base font-bold text-white sm:text-lg">{card.title}</p>
            <p className="break-words text-sm text-white/80">{card.desc}</p>
          </Link>
        ))}
      </div>

      {/* Promo banner — исходный макет */}
      <Link
        href="#"
        className="mb-6 flex min-h-[160px] w-full min-w-0 overflow-hidden rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 sm:h-[200px]"
      >
        <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-6">
          <div className="min-w-0">
            <h2 className="break-words text-lg font-bold uppercase text-white sm:text-2xl">
              Sportmax Fitness Fest 2026
            </h2>
            <p className="mt-1 break-words text-sm text-white/90">Успей купить по самой низкой цене</p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-teal-600">
            Купить билет
          </span>
        </div>
        <div className="hidden w-1/3 shrink-0 bg-white/10 sm:block" />
      </Link>

      {/* QR-код — prominent card */}
      <Link
        href="/cabinet/dashboard/qr"
        className="mb-6 flex min-w-0 items-center gap-4 overflow-hidden rounded-xl bg-[#003F93] p-4 transition hover:bg-[#055ED5] sm:p-5"
      >
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/20 sm:size-14">
          <QrCode className="size-6 text-white sm:size-8" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold text-white sm:text-lg">Пропуск в клуб</p>
          <p className="truncate text-sm text-white/80">Покажите QR-код на reception</p>
        </div>
        <ChevronRight className="size-5 shrink-0 text-white" />
      </Link>

      {/* Quick stats */}
      <div className="mb-8 grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/cabinet/dashboard/subscription"
          className="group rounded-xl border border-white/10 bg-white/5 p-5 transition-all hover:border-[#003F93]/50 hover:bg-white/10"
        >
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-[#003F93]/20 p-3">
              <CreditCard className="size-6 text-[#003F93]" />
            </div>
            <ChevronRight className="size-5 text-gray-500 transition group-hover:translate-x-1 group-hover:text-white" />
          </div>
          <p className="mt-4 text-2xl font-bold text-white">
            {planName !== "—" ? planName : "Безлимит"}
          </p>
          <p className="text-sm text-gray-400">
            {planUntil !== "—" ? `до ${planUntil}` : "до 15.06.2025"}
          </p>
        </Link>

        <div className="rounded-xl border border-white/10 bg-white/5 p-5">
          <div className="rounded-lg bg-emerald-500/20 p-3">
            <Zap className="size-6 text-emerald-400" />
          </div>
          <p className="mt-4 text-2xl font-bold text-white">{visitsMonthLabel}</p>
          <p className="text-sm text-gray-400">посещений в этом месяце</p>
        </div>

        <Link
          href="/cabinet/dashboard/schedule"
          className="group rounded-xl border border-white/10 bg-white/5 p-5 transition-all hover:border-[#003F93]/50 hover:bg-white/10"
        >
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-amber-500/20 p-3">
              <Calendar className="size-6 text-amber-400" />
            </div>
            <ChevronRight className="size-5 text-gray-500 transition group-hover:translate-x-1 group-hover:text-white" />
          </div>
          <p className="mt-4 text-2xl font-bold text-white">{bookingsLabel}</p>
          <p className="text-sm text-gray-400">записи на тренировки</p>
        </Link>

        <Link
          href="/cabinet/dashboard/visits"
          className="group rounded-xl border border-white/10 bg-white/5 p-5 transition-all hover:border-[#003F93]/50 hover:bg-white/10"
        >
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-violet-500/20 p-3">
              <Clock className="size-6 text-violet-400" />
            </div>
            <ChevronRight className="size-5 text-gray-500 transition group-hover:translate-x-1 group-hover:text-white" />
          </div>
          <p className="mt-4 text-2xl font-bold text-white">{visitsTotalLabel}</p>
          <p className="text-sm text-gray-400">всего посещений</p>
        </Link>
      </div>

      {/* Расписание */}
      <section className="mb-8 min-w-0">
        <div className="mb-4 flex min-w-0 items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold text-white">Расписание</h2>
            <p className="truncate text-sm text-gray-400">Твои ближайшие тренировки</p>
          </div>
          <Link
            href="/cabinet/dashboard/schedule"
            className="shrink-0 flex items-center gap-1 text-sm font-medium text-[#003F93] hover:underline"
          >
            Всё расписание
            <ChevronRight className="size-4" />
          </Link>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {weekDays.map((day, i) => (
            <div
              key={day}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium ${
                i === adjustedDay
                  ? "bg-[#003F93] text-white"
                  : "bg-white/5 text-gray-400"
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-3">
          {scheduleRows.map((workout) => (
            <div
              key={`${workout.slotId}-${workout.time}-${workout.name}`}
              className="flex min-w-0 flex-col gap-3 rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-white/20 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex gap-4">
                <div className="flex shrink-0 flex-col items-center rounded-lg bg-[#003F93]/20 px-3 py-2">
                  <span className="text-sm font-bold text-[#003F93]">{workout.time}</span>
                  <span className="text-[10px] text-[#003F93]/80">{workout.duration}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{workout.name}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" />
                      {workout.room}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="size-3" />
                      {workout.trainer}
                    </span>
                  </div>
                  {workout.booked ? (
                    <span className="mt-2 inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-400">
                      ✓ Есть запись
                    </span>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  workout.booked
                    ? "border border-white/20 text-gray-400 hover:border-red-500/50 hover:text-red-400"
                    : "bg-[#003F93] text-white hover:bg-[#055ED5]"
                }`}
              >
                {workout.booked ? "Отменить" : "Записаться"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Помощник / AI Assistant */}
      <div className="mb-8 flex min-w-0 items-center justify-between gap-4 overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 sm:p-5">
        <div className="flex items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-xl bg-[#003F93]/20">
            <MessageCircle className="size-6 text-[#003F93]" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">Помощник Sportmax</p>
            <p className="truncate text-sm text-gray-400">Моментальные ответы 24/7</p>
          </div>
        </div>
        <Link
          href="#"
          className="text-sm font-medium text-[#003F93] hover:underline"
        >
          Написать →
        </Link>
      </div>

      {/* Сервисы */}
      <section className="min-w-0">
        <h2 className="mb-4 text-xl font-bold text-white">Сервисы</h2>
        <div className="grid min-w-0 grid-cols-2 gap-4 sm:grid-cols-4">
          <Link
            href="/cabinet/dashboard/schedule"
            className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50 hover:bg-white/10"
          >
            <Calendar className="size-8 text-[#003F93]" />
            <span className="text-center text-sm font-medium text-white">Дневник тренировок</span>
          </Link>
          <Link
            href="/cabinet/dashboard/body-analysis"
            className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50 hover:bg-white/10"
          >
            <Dumbbell className="size-8 text-[#003F93]" />
            <span className="text-center text-sm font-medium text-white">Анализ тела</span>
          </Link>
          <Link
            href="/cabinet/dashboard/trainers"
            className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50 hover:bg-white/10"
          >
            <Users className="size-8 text-[#003F93]" />
            <span className="text-center text-sm font-medium text-white">Избранное</span>
          </Link>
          <Link
            href="/cabinet/dashboard/shop"
            className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50 hover:bg-white/10"
          >
            <ShoppingBag className="size-8 text-[#003F93]" />
            <span className="text-center text-sm font-medium text-white">Магазин</span>
          </Link>
          <Link
            href="#"
            className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-[#003F93]/50 hover:bg-white/10"
          >
            <BookOpen className="size-8 text-[#003F93]" />
            <span className="text-center text-sm font-medium text-white">Инструкции к тренажерам</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
