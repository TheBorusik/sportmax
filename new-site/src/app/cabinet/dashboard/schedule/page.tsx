"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, MapPin, Users, Plus, SlidersHorizontal, X } from "lucide-react";
import { schedulePageFallbackSlotsForDate } from "@/lib/cabinetUi";
import { getRegistrationStatus } from "@/lib/scheduleRegistration";
import { scheduleSlotDisplay } from "@/lib/scheduleSlotFromApi";
import { useApi } from "@/lib/ws-api";

const weekDays = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];

const workoutMeta: Record<string, { description: string; imageSeed: string }> = {
  "Йога": { description: "Древняя практика, объединяющая тело и разум. Развивает гибкость, силу и баланс. Подходит для любого уровня подготовки. Идеально для расслабления и снятия стресса.", imageSeed: "yoga" },
  "Пилатес": { description: "Система упражнений для укрепления мышц корпуса, улучшения осанки и координации. Мягкая нагрузка с фокусом на контроль дыхания и точность движений.", imageSeed: "pilates" },
  "HIIT": { description: "Высокоинтенсивные интервальные тренировки. Короткие рывки максимальной нагрузки чередуются с отдыхом. Эффективное сжигание калорий и повышение выносливости.", imageSeed: "hiit" },
  "Стретчинг": { description: "Комплекс упражнений на растяжку мышц и повышение эластичности связок. Снижает мышечное напряжение, улучшает гибкость и ускоряет восстановление после тренировок.", imageSeed: "stretching" },
  "CrossFit": { description: "Функциональный фитнес с элементами гимнастики, тяжёлой атлетики и кардио. Разнообразные WOD-тренировки для развития силы, выносливости и скорости.", imageSeed: "crossfit" },
  "Функциональный тренинг": { description: "Упражнения, имитирующие повседневные движения. Укрепляет мышцы-стабилизаторы, улучшает координацию и снижает риск травм в быту.", imageSeed: "functional" },
  "TRX": { description: "Тренировки с петлями TRX. Использование веса тела для развития силы, баланса и стабильности. Подходит для любого уровня — нагрузка регулируется углом наклона.", imageSeed: "trx" },
  "Бодифлекс": { description: "Дыхательная гимнастика в сочетании с упражнениями на растяжку. Активизирует метаболизм и укрепляет мышцы пресса при минимальной нагрузке на суставы.", imageSeed: "bodyflex" },
  "Степ-аэробика": { description: "Кардиотренировка на специальной платформе. Улучшает работу сердечно-сосудистой системы, координацию и чувство ритма. Энергичная и динамичная нагрузка.", imageSeed: "step" },
  "Плавание": { description: "Полноценная кардиотренировка без нагрузки на суставы. Развивает выносливость, укрепляет мышцы спины и улучшает осанку. Подходит для всех возрастов.", imageSeed: "swimming" },
  "Бокс": { description: "Тренировка на основе боксёрских техник. Развивает скорость, реакцию и выносливость. Отличный способ снять стресс и выплеснуть энергию.", imageSeed: "boxing" },
  "Утренняя зарядка": { description: "Лёгкая утренняя разминка для пробуждения тела. Суставная гимнастика, базовые упражнения и растяжка. Идеальное начало дня.", imageSeed: "morning" },
  "Детская гимнастика": { description: "Развивающие занятия для детей. Укрепление мышц, развитие гибкости и координации. Обучение в игровой форме под руководством опытного тренера.", imageSeed: "kids" },
};
const shortDays = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];

type ScheduleItem = {
  slotId: number;
  startsAt: string;
  time: string;
  duration: string;
  name: string;
  trainer: string;
  room: string;
  spots: number;
  registration?: string;
};

export default function SchedulePage() {
  const api = useApi();
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [selectedWorkout, setSelectedWorkout] = useState<ScheduleItem | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterTypes, setFilterTypes] = useState<Set<string>>(new Set());
  const [filterRooms, setFilterRooms] = useState<Set<string>>(new Set());
  const [filterTrainers, setFilterTrainers] = useState<Set<string>>(new Set());
  const [serverWorkoutsByDate, setServerWorkoutsByDate] = useState<Record<string, ScheduleItem[]>>({});
  const [bookingsBySlotId, setBookingsBySlotId] = useState<Record<number, number>>({});

  const selectedWeekday = selectedDate.getDay();
  const weekdayIndex = selectedWeekday === 0 ? 6 : selectedWeekday - 1;
  const dateKey = selectedDate.toISOString().slice(0, 10);
  const serverWorkouts = serverWorkoutsByDate[dateKey] ?? [];
  const fallbackWorkouts = useMemo(
    () => schedulePageFallbackSlotsForDate(selectedDate),
    [selectedDate],
  );
  const rawWorkouts = (
    serverWorkouts.length > 0 ? serverWorkouts : fallbackWorkouts
  ) as ScheduleItem[];
  const workouts = rawWorkouts.filter((w) => {
    const matchType = filterTypes.size === 0 || filterTypes.has(w.name);
    const matchRoom = filterRooms.size === 0 || filterRooms.has(w.room);
    const matchTrainer = filterTrainers.size === 0 || filterTrainers.has(w.trainer);
    return matchType && matchRoom && matchTrainer;
  });

  const allWorkoutNames = [...new Set(rawWorkouts.map((w) => w.name))].sort();
  const allRooms = [...new Set(rawWorkouts.map((w) => w.room))].sort();
  const allTrainers = [...new Set(rawWorkouts.map((w) => w.trainer))].sort();

  const activeFiltersCount = filterTypes.size + filterRooms.size + filterTrainers.size;
  const toggleType = (key: string) => setFilterTypes((s) => { const next = new Set(s); if (next.has(key)) next.delete(key); else next.add(key); return next; });
  const toggleRoom = (key: string) => setFilterRooms((s) => { const next = new Set(s); if (next.has(key)) next.delete(key); else next.add(key); return next; });
  const toggleTrainer = (key: string) => setFilterTrainers((s) => { const next = new Set(s); if (next.has(key)) next.delete(key); else next.add(key); return next; });
  const clearFilters = () => {
    setFilterTypes(new Set());
    setFilterRooms(new Set());
    setFilterTrainers(new Set());
  };

  const closeModal = useCallback(() => setSelectedWorkout(null), []);

  useEffect(() => {
    if (!selectedWorkout) return;
    const handleEscape = (e: KeyboardEvent) => e.key === "Escape" && closeModal();
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [selectedWorkout, closeModal]);

  useEffect(() => {
    if (!filterOpen) return;
    const handleEscape = (e: KeyboardEvent) => e.key === "Escape" && setFilterOpen(false);
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [filterOpen]);

  useEffect(() => {
    if (!api) return;

    let alive = true;
    (async () => {
      const [types, rooms, trainers, schedule] = await Promise.all([
        api.workoutTypeGetAll(),
        api.roomGetAll(),
        api.trainerGetAll({ Limit: 200 }),
        api.scheduleSlotQuery({ Date: selectedDate }),
      ]);

      if (!alive) return;

      const typeById = new Map<number, string>((types?.WorkoutTypes ?? []).map((t) => [Number(t.Id), String(t.Name)]));
      const typeDurationById = new Map<number, number>(
        (types?.WorkoutTypes ?? []).map((t) => [Number(t.Id), Number(t.Duration ?? 0)]),
      );
      const durationFor = (wid: number) => {
        const d = typeDurationById.get(wid);
        return d != null && d > 0 ? d : 60;
      };
      const roomById = new Map<number, string>((rooms?.Rooms ?? []).map((r) => [Number(r.Id), String(r.Name)]));
      const trainerById = new Map<number, string>((trainers?.Trainers ?? []).map((t) => [Number(t.Id), String(t.Name)]));

      const mapped: ScheduleItem[] = (schedule?.Slots ?? []).map((s) => {
        const { time, durationLabel, startsAtIso, spots } = scheduleSlotDisplay(
          s,
          selectedDate,
          durationFor,
        );

        const name = typeById.get(Number(s.WorkoutTypeId)) ?? `WorkoutType #${String(s.WorkoutTypeId)}`;
        const room = roomById.get(Number(s.RoomId ?? 0)) ?? (s.RoomId ? `Room #${String(s.RoomId)}` : "Зал");
        const tid = s.TrainerId != null ? Number(s.TrainerId) : 0;
        const trainer = tid ? trainerById.get(tid) ?? `Тренер #${tid}` : "Тренер";

        return {
          slotId: Number(s.Id),
          startsAt: startsAtIso,
          time,
          duration: durationLabel,
          name,
          trainer,
          room,
          spots,
        };
      });

      setServerWorkoutsByDate((prev) => ({ ...prev, [dateKey]: mapped }));
    })().catch(() => {});

    return () => {
      alive = false;
    };
  }, [api, selectedDate, dateKey]);

  useEffect(() => {
    if (!api) return;
    let alive = true;

    const from = new Date(selectedDate);
    from.setHours(0, 0, 0, 0);
    const to = new Date(selectedDate);
    to.setHours(23, 59, 59, 999);

    api
      .userBookingQuery({ From: from, To: to, Limit: 200 })
      .then((r) => {
        if (!alive) return;
        const map: Record<number, number> = {};
        for (const b of r?.Bookings ?? []) {
          const slotId = Number(b.SlotId);
          const bookingId = Number(b.Id);
          if (slotId && bookingId) map[slotId] = bookingId;
        }
        setBookingsBySlotId(map);
      })
      .catch(() => {
        // ignore (empty state)
        if (!alive) return;
        setBookingsBySlotId({});
      });

    return () => {
      alive = false;
    };
  }, [api, selectedDate]);

  const getWeekDates = () => {
    const result: { date: Date; day: string; num: number; isSelected: boolean; isToday: boolean }[] = [];
    const startOfWeek = new Date(selectedDate);
    const dayOfWeek = startOfWeek.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    startOfWeek.setDate(startOfWeek.getDate() + mondayOffset);
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const today = new Date();
      result.push({
        date: d,
        day: shortDays[i],
        num: d.getDate(),
        isSelected: selectedDate.toDateString() === d.toDateString(),
        isToday: today.toDateString() === d.toDateString(),
      });
    }
    return result;
  };

  const weekDates = getWeekDates();
  const goPrevWeek = () => setSelectedDate((d) => { const n = new Date(d); n.setDate(n.getDate() - 7); return n; });
  const goNextWeek = () => setSelectedDate((d) => { const n = new Date(d); n.setDate(n.getDate() + 7); return n; });

  return (
    <div className="p-4 pb-20 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Расписание тренировок
        </h1>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className={`relative rounded-lg p-2 transition hover:bg-white/10 hover:text-white ${filterOpen ? "bg-white/10 text-white" : "text-gray-400"}`}
          aria-label="Фильтры"
        >
          <SlidersHorizontal className="size-5" />
          {activeFiltersCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-[#003F93] text-[10px] font-medium text-white">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* Week navigation — стрелки переключают недели */}
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={goPrevWeek}
          className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Предыдущая неделя"
        >
          <ChevronLeft className="size-6" />
        </button>
        <p className="text-center text-lg font-medium text-white">
          {weekDays[weekdayIndex]}, {selectedDate.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}
        </p>
        <button
          type="button"
          onClick={goNextWeek}
          className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Следующая неделя"
        >
          <ChevronRight className="size-6" />
        </button>
      </div>
      <div className="mb-6 flex w-full gap-2 overflow-x-auto pb-2 lg:grid lg:grid-cols-7 lg:overflow-visible lg:pb-0">
        {weekDates.map((item) => (
          <button
            key={item.date.toISOString()}
            type="button"
            onClick={() => setSelectedDate(item.date)}
            className={`flex shrink-0 flex-col items-center justify-center rounded-xl px-4 py-3 text-sm font-medium transition lg:min-w-0 lg:w-full lg:shrink ${
              item.isSelected
                ? "bg-[#003F93] text-white"
                : item.isToday
                  ? "border border-[#003F93]/50 bg-[#003F93]/10 text-white"
                  : "border border-white/10 bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span>{item.day}</span>
            <span className="mt-0.5 text-lg font-bold">{item.num}</span>
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {workouts.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center">
            <p className="text-gray-400">
              {activeFiltersCount > 0
                ? "Нет тренировок по выбранным фильтрам"
                : "Нет тренировок на этот день"}
            </p>
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-3 text-sm text-[#003F93] hover:underline"
              >
                Сбросить фильтры
              </button>
            )}
          </div>
        ) : (
          workouts.map((workout) => {
            const regStatus = getRegistrationStatus(selectedDate, workout.time);
            const bookingId = bookingsBySlotId[workout.slotId];
            const isBooked = Boolean(bookingId);
            const isDemoSlot = workout.slotId < 1;
            return (
          <div
            key={workout.slotId}
            className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-white/20 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex gap-4">
              <div className="flex shrink-0 flex-col items-center rounded-lg bg-[#003F93]/20 px-3 py-2">
                <span className="text-sm font-bold text-[#003F93]">
                  {workout.time}
                </span>
                <span className="text-[10px] text-[#003F93]/80">
                  {workout.duration}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setSelectedWorkout(workout)}
                  className="text-left font-semibold text-white transition hover:text-[#055ED5]"
                >
                  {workout.name}
                </button>
                <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3" />
                    {workout.room}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="size-3" />
                    {workout.trainer}
                  </span>
                </div>
                {(workout.registration || !regStatus.canRegister) && (
                  <p className="mt-2 text-xs text-gray-500">
                    {!regStatus.canRegister ? regStatus.reason : workout.registration}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              disabled={isDemoSlot || !api || (!isBooked && !regStatus.canRegister)}
              title={
                isDemoSlot
                  ? "Пример расписания — запись доступна на слотах с сервера"
                  : !api
                    ? "Нет подключения к серверу"
                    : !isBooked && !regStatus.canRegister
                      ? regStatus.reason
                      : undefined
              }
              onClick={() => {
                if (!api || isDemoSlot) return;
                if (isBooked) {
                  void api.userBookingCancel({ Id: bookingId }).then(() => {
                    setBookingsBySlotId((prev) => {
                      const next = { ...prev };
                      delete next[workout.slotId];
                      return next;
                    });
                  });
                  return;
                }
                void api
                  .userBookingAdd({ SlotId: workout.slotId, WorkoutDate: new Date(workout.startsAt) })
                  .then((r) => {
                  const id = Number(r?.Booking?.Id);
                  if (!id) return;
                  setBookingsBySlotId((prev) => ({ ...prev, [workout.slotId]: id }));
                });
              }}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                isBooked
                  ? "border border-white/20 text-gray-300 hover:border-red-500/50 hover:text-red-400"
                  : regStatus.canRegister
                    ? "bg-[#003F93] text-white hover:bg-[#055ED5]"
                    : "cursor-not-allowed bg-white/10 text-gray-500"
              }`}
            >
              <Plus className="size-4" />
              {isBooked ? "Отменить" : "Записаться"}
            </button>
          </div>
            );
          })
        )}
      </div>

      {selectedWorkout && (
        <WorkoutDetailModal
          workout={selectedWorkout}
          workoutDate={selectedDate}
          demoSlot={selectedWorkout.slotId < 1}
          onClose={closeModal}
        />
      )}

      {filterOpen && (
        <FilterModal
          filterTypes={filterTypes}
          filterRooms={filterRooms}
          filterTrainers={filterTrainers}
          toggleType={toggleType}
          toggleRoom={toggleRoom}
          toggleTrainer={toggleTrainer}
          clearFilters={clearFilters}
          onClose={() => setFilterOpen(false)}
          allWorkoutNames={allWorkoutNames}
          allRooms={allRooms}
          allTrainers={allTrainers}
          filteredCount={workouts.length}
        />
      )}
    </div>
  );
}

function FilterModal({
  filterTypes,
  filterRooms,
  filterTrainers,
  toggleType,
  toggleRoom,
  toggleTrainer,
  clearFilters,
  onClose,
  allWorkoutNames,
  allRooms,
  allTrainers,
  filteredCount,
}: {
  filterTypes: Set<string>;
  filterRooms: Set<string>;
  filterTrainers: Set<string>;
  toggleType: (key: string) => void;
  toggleRoom: (key: string) => void;
  toggleTrainer: (key: string) => void;
  clearFilters: () => void;
  onClose: () => void;
  allWorkoutNames: string[];
  allRooms: string[];
  allTrainers: string[];
  filteredCount: number;
}) {
  const hasFilters = filterTypes.size > 0 || filterRooms.size > 0 || filterTrainers.size > 0;
  const n = filteredCount;
  const countLabel = n % 10 === 1 && n % 100 !== 11 ? "тренировку" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "тренировки" : "тренировок";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-modal-title"
    >
      <div className="absolute inset-0 bg-black/70" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl bg-[#1B1C24] sm:max-h-[80vh] sm:rounded-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 p-4">
          <h2 id="filter-modal-title" className="text-lg font-semibold text-white">
            Фильтры
          </h2>
          <div className="flex items-center gap-2">
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm text-gray-400 hover:text-white"
              >
                Сбросить
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex size-8 items-center justify-center rounded-lg text-gray-400 hover:bg-white/10 hover:text-white"
              aria-label="Закрыть"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <section>
            <h3 className="mb-2 text-sm font-medium text-gray-400">Тип тренировки</h3>
            <div className="flex flex-wrap gap-2">
              {allWorkoutNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggleType(name)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    filterTypes.has(name)
                      ? "bg-[#003F93] text-white"
                      : "border border-white/10 bg-white/5 text-gray-400 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </section>
          <section>
            <h3 className="mb-2 text-sm font-medium text-gray-400">Зал</h3>
            <div className="flex flex-wrap gap-2">
              {allRooms.map((room) => (
                <button
                  key={room}
                  type="button"
                  onClick={() => toggleRoom(room)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    filterRooms.has(room)
                      ? "bg-[#003F93] text-white"
                      : "border border-white/10 bg-white/5 text-gray-400 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {room}
                </button>
              ))}
            </div>
          </section>
          <section>
            <h3 className="mb-2 text-sm font-medium text-gray-400">Тренер</h3>
            <div className="flex flex-wrap gap-2">
              {allTrainers.map((trainer) => (
                <button
                  key={trainer}
                  type="button"
                  onClick={() => toggleTrainer(trainer)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    filterTrainers.has(trainer)
                      ? "bg-[#003F93] text-white"
                      : "border border-white/10 bg-white/5 text-gray-400 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {trainer}
                </button>
              ))}
            </div>
          </section>
        </div>
        <div className="shrink-0 border-t border-white/10 p-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-[#003F93] py-3 font-medium text-white transition hover:bg-[#055ED5]"
          >
            Показать {filteredCount} {countLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function WorkoutDetailModal({
  workout,
  workoutDate,
  demoSlot,
  onClose,
}: {
  workout: ScheduleItem;
  workoutDate: Date;
  demoSlot: boolean;
  onClose: () => void;
}) {
  const regStatus = getRegistrationStatus(workoutDate, workout.time);
  const meta = workoutMeta[workout.name];
  const imageUrl = meta
    ? `https://picsum.photos/seed/${meta.imageSeed}/600/400`
    : "https://picsum.photos/seed/fitness/600/400";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workout-modal-title"
    >
      <div
        className="absolute inset-0 bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-[#1B1C24] sm:max-h-[85vh] sm:rounded-2xl">
        <div className="relative h-48 shrink-0 overflow-hidden bg-white/5 sm:h-64">
          <Image
            src={imageUrl}
            alt={workout.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 512px"
            unoptimized
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
            aria-label="Закрыть"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto p-6">
          <h2 id="workout-modal-title" className="text-2xl font-bold text-white">
            {workout.name}
          </h2>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-400">
            <span className="flex items-center gap-2">
              <span className="rounded bg-[#003F93]/20 px-2 py-0.5 text-[#003F93]">
                {workout.time}
              </span>
              {workout.duration}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="size-4" />
              {workout.room}
            </span>
            <span className="flex items-center gap-1">
              <Users className="size-4" />
              {workout.trainer}
            </span>
          </div>
          {meta?.description && (
            <p className="mt-4 text-gray-300">{meta.description}</p>
          )}
          {(workout.registration || !regStatus.canRegister) && (
            <p className="mt-3 text-sm text-gray-500">
              {!regStatus.canRegister ? regStatus.reason : workout.registration}
            </p>
          )}
          <button
            type="button"
            disabled={demoSlot || !regStatus.canRegister}
            title={
              demoSlot
                ? "Пример расписания"
                : !regStatus.canRegister
                  ? regStatus.reason
                  : undefined
            }
            className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-medium transition ${
              !demoSlot && regStatus.canRegister
                ? "bg-[#003F93] text-white hover:bg-[#055ED5]"
                : "cursor-not-allowed bg-white/10 text-gray-500"
            }`}
            onClick={onClose}
          >
            <Plus className="size-5" />
            Записаться на тренировку
          </button>
        </div>
      </div>
    </div>
  );
}
