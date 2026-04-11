"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAdminApi } from "@/lib/admin-api-provider";

type BookingRow = {
  id: number;
  time: string;
  clientId: number;
  clientName: string;
  type: string;
  trainerName: string;
  status: "scheduled" | "completed" | "cancelled";
  notes?: string;
};

type WaitingRow = {
  id: number;
  clientId: number;
  clientName: string;
  waitingSince: string;
};

function isoToday(hours: number, minutes: number): string {
  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

function initialTodayBookings(): BookingRow[] {
  return [
    {
      id: 1,
      time: isoToday(10, 0),
      clientId: 1,
      clientName: "Иванов Иван Иванович",
      type: "Персональное занятие",
      trainerName: "Петров Петр",
      status: "scheduled",
      notes: "Первое занятие",
    },
    {
      id: 2,
      time: isoToday(11, 30),
      clientId: 2,
      clientName: "Петрова Мария Сергеевна",
      type: "Групповое занятие",
      trainerName: "Сидоров Сидор",
      status: "completed",
    },
    {
      id: 3,
      time: isoToday(14, 0),
      clientId: 3,
      clientName: "Сидоров Петр Алексеевич",
      type: "Персональное занятие",
      trainerName: "Петров Петр",
      status: "scheduled",
    },
    {
      id: 4,
      time: isoToday(15, 30),
      clientId: 1,
      clientName: "Иванов Иван Иванович",
      type: "Групповое занятие",
      trainerName: "Сидоров Сидор",
      status: "cancelled",
    },
  ];
}

function initialWaitingClients(): WaitingRow[] {
  const now = Date.now();
  return [
    {
      id: 1,
      clientId: 5,
      clientName: "Козлов Алексей Владимирович",
      waitingSince: new Date(now - 23 * 60 * 1000).toISOString(),
    },
    {
      id: 2,
      clientId: 6,
      clientName: "Смирнова Анна Петровна",
      waitingSince: new Date(now - 13 * 60 * 1000).toISOString(),
    },
  ];
}

function formatBookingTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

function formatWaitingTimeRu(iso: string): string {
  const since = new Date(iso).getTime();
  const minutes = Math.floor((Date.now() - since) / 60000);
  if (minutes < 1) return "менее минуты";
  if (minutes === 1) return "1 минуту";
  if (minutes >= 2 && minutes <= 4) return `${minutes} минуты`;
  if (minutes < 60) return `${minutes} минут`;
  const hours = Math.floor(minutes / 60);
  if (hours === 1) return "1 час";
  if (hours >= 2 && hours <= 4) return `${hours} часа`;
  return `${hours} часов`;
}

const TODAY_FILTER_LABELS: Record<string, string> = {
  all: "Все записи",
  scheduled: "Только запланированные",
  completed: "Завершенные",
  cancelled: "Отмененные",
};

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

type ClubClient = {
  id: number;
  visitId?: number;
  name: string;
  membership?: string;
  checkInTime?: string;
  validUntilTime?: string;
};

function formatPassTime(iso?: string): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

export function ReceptionPageClient() {
  const router = useRouter();
  const adminApi = useAdminApi();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Array<{ id: number; name: string; phone: string; cardNumber?: string }>>([]);
  const [searching, setSearching] = useState(false);
  const [inClub, setInClub] = useState<ClubClient[]>([]);
  const [cardReaderEnabled, setCardReaderEnabled] = useState(true);
  const [cardReaderMode, setCardReaderMode] = useState<"local" | "remote">("local");
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [todayBookings, setTodayBookings] = useState<BookingRow[]>(initialTodayBookings);
  const [todayFilter, setTodayFilter] = useState<"all" | "scheduled" | "completed" | "cancelled">("all");
  const [waitingClients, setWaitingClients] = useState<WaitingRow[]>(initialWaitingClients);
  const [, setWaitTick] = useState(0);
  const tRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setWaitTick((n) => n + 1), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const filteredTodayBookings = useMemo(() => {
    if (todayFilter === "all") return todayBookings;
    return todayBookings.filter((b) => b.status === todayFilter);
  }, [todayBookings, todayFilter]);

  function toggleTodayFilter() {
    const order: Array<"all" | "scheduled" | "completed" | "cancelled"> = [
      "all",
      "scheduled",
      "completed",
      "cancelled",
    ];
    const i = order.indexOf(todayFilter);
    setTodayFilter(order[(i + 1) % order.length]!);
  }

  function markBookingCompleted(bookingId: number) {
    setTodayBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: "completed" as const } : b))
    );
    alert("Запись отмечена как завершённая (мок)");
  }

  function cancelBookingRecord(bookingId: number) {
    if (!confirm("Отменить запись?")) return;
    setTodayBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" as const } : b))
    );
  }

  function callWaitingClient(rowId: number) {
    const row = waitingClients.find((w) => w.id === rowId);
    setWaitingClients((prev) => prev.filter((w) => w.id !== rowId));
    alert(row ? `Клиент «${row.clientName}» вызван (мок)` : "Вызов");
  }

  const loadClub = useCallback(async () => {
    const res = await adminApi.getReceptionClientsInClub();
    const data = (await res.json()) as { clients?: ClubClient[] };
    setInClub(Array.isArray(data.clients) ? data.clients : []);
  }, [adminApi]);

  useEffect(() => {
    void loadClub();
  }, [loadClub]);

  useEffect(() => {
    if (tRef.current) clearTimeout(tRef.current);
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    tRef.current = setTimeout(() => {
      void (async () => {
        setSearching(true);
        try {
          const res = await adminApi.searchReceptionClients(q);
          const data = await res.json();
          setResults(Array.isArray(data) ? data : []);
        } catch {
          setResults([]);
        } finally {
          setSearching(false);
        }
      })();
    }, 300);
    return () => {
      if (tRef.current) clearTimeout(tRef.current);
    };
  }, [query, adminApi]);

  async function checkInFromSearch(c: { id: number; name: string; cardNumber?: string }) {
    const res = await adminApi.receptionCheckIn({
      clientId: c.id,
      membershipId: c.cardNumber ? `card_${c.cardNumber}` : null,
      membershipType: c.cardNumber ? `Абонемент #${c.cardNumber}` : null,
    });
    const data = (await res.json()) as { success?: boolean; message?: string };
    if (data.success) {
      alert(`Клиент ${c.name} пропущен`);
      setQuery("");
      setResults([]);
      void loadClub();
    } else {
      alert(data.message || "Ошибка");
    }
  }

  function checkOut(c: ClubClient) {
    if (!confirm(`Выписать ${c.name}?`)) return;
    void (async () => {
      const visitId = c.visitId ?? c.id;
      const res = await adminApi.receptionCheckOut(visitId, { clientId: c.id });
      const data = (await res.json()) as { success?: boolean; message?: string };
      if (data.success) {
        alert("Клиент выписан");
        void loadClub();
      } else alert(data.message || "Ошибка");
    })();
  }

  const cardReaderModeLabel = cardReaderMode === "local" ? "Локальный режим" : "Удалённый API";

  return (
    <div className="page__main w-full max-w-none space-y-6">
      {/* Верхний блок — как в Nuxt: заголовок, поиск, считыватель */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-lg backdrop-blur-md md:p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
          <div className="shrink-0 lg:max-w-[220px]">
            <h1 className="page__title text-2xl text-white">Ресепшен</h1>
            <p className="mt-1 text-sm text-gray-400">Управление приемом клиентов и записями</p>
          </div>

          <div className="min-w-0 flex-1">
            <div className="relative">
              <div className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-gray-500">
                <SearchIcon className="size-5" />
              </div>
              <input
                type="search"
                className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-11 pr-10 text-sm text-gray-100 placeholder:text-gray-500 focus:border-[#003F93]/50 focus:outline-none focus:ring-1 focus:ring-[#003F93]/40"
                placeholder="Поиск клиента по имени, телефону или номеру карты..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
              />
              {query ? (
                <button
                  type="button"
                  className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-lg p-1.5 text-gray-500 hover:bg-white/10 hover:text-gray-200"
                  onClick={() => {
                    setQuery("");
                    setResults([]);
                  }}
                  aria-label="Очистить поиск"
                >
                  ×
                </button>
              ) : null}
              {searching ? (
                <div className="pointer-events-none absolute right-10 top-1/2 z-10 -translate-y-1/2">
                  <span className="inline-block size-4 animate-spin rounded-full border-2 border-white/20 border-t-[#003F93]" />
                </div>
              ) : null}
            </div>

            {(results.length > 0 || (query.trim().length >= 2 && !searching)) && (
              <div className="relative z-20 mt-2 max-h-72 overflow-auto rounded-xl border border-white/10 bg-[#14151a] shadow-xl">
                {results.length > 0 ? (
                  <ul className="divide-y divide-white/10">
                    {results.map((c) => (
                      <li key={c.id} className="flex flex-wrap items-center gap-3 p-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link href={`/clients/${c.id}?from=reception`} className="font-medium text-white hover:underline">
                            {c.name}
                          </Link>
                          <div className="text-xs text-gray-400">
                            {c.phone ? <span>{c.phone}</span> : null}
                            {c.cardNumber ? (
                              <span className={c.phone ? " ml-2" : ""}>Карта: {c.cardNumber}</span>
                            ) : null}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="shrink-0 rounded-lg bg-[#003F93] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#055ED5]"
                          onClick={() => void checkInFromSearch(c)}
                        >
                          Пропустить в клуб
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex flex-col items-center gap-2 py-8 text-center text-gray-400">
                    <span className="text-2xl" aria-hidden>
                      🔍
                    </span>
                    <p className="text-sm">Клиент не найден</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="shrink-0 space-y-3 lg:w-[280px] lg:border-l lg:border-white/10 lg:pl-6">
            <div className="flex items-center justify-between gap-3 text-sm text-gray-300">
              <span id="card-reader-label">Считыватель карт</span>
              <button
                type="button"
                role="switch"
                aria-checked={cardReaderEnabled}
                aria-labelledby="card-reader-label"
                onClick={() => setCardReaderEnabled((v) => !v)}
                className={`relative h-7 w-12 shrink-0 rounded-full p-0.5 transition-colors ${
                  cardReaderEnabled ? "bg-emerald-600/90" : "bg-white/15"
                }`}
              >
                <span
                  className={`block size-6 rounded-full bg-white shadow transition-transform ${
                    cardReaderEnabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
            {cardReaderEnabled ? (
              <div className="space-y-2 rounded-xl border border-white/10 bg-black/20 p-3 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-gray-300">
                  <span className="inline-block size-2 rounded-full bg-emerald-400" />
                  <span>{cardReaderModeLabel}</span>
                  {cardReaderMode === "local" ? (
                    <button
                      type="button"
                      className="ml-auto rounded-md border border-white/15 px-2 py-1 text-gray-200 hover:bg-white/10"
                      title="Мок: без реального устройства"
                      onClick={() => alert("В мок-режиме активация считывателя не требуется.")}
                    >
                      Активировать
                    </button>
                  ) : null}
                </div>
                <select
                  className="w-full rounded-lg border border-white/15 bg-white/5 px-2 py-2 text-sm text-gray-100"
                  value={cardReaderMode}
                  onChange={(e) => setCardReaderMode(e.target.value as "local" | "remote")}
                >
                  <option value="local">Локальный (этот ПК)</option>
                  <option value="remote">Удаленный (API)</option>
                </select>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Быстрые действия */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setScanModalOpen(true)}
          className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-left shadow-lg backdrop-blur-md transition hover:border-[#003F93]/40 hover:bg-white/[0.07]"
        >
          <span className="text-3xl" aria-hidden>
            📷
          </span>
          <div>
            <h3 className="font-semibold text-white">Сканирование</h3>
            <p className="mt-1 text-sm text-gray-400">Сканировать QR-код клиента</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => router.push("/clients")}
          className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-left shadow-lg backdrop-blur-md transition hover:border-[#003F93]/40 hover:bg-white/[0.07]"
        >
          <span className="text-3xl" aria-hidden>
            👤
          </span>
          <div>
            <h3 className="font-semibold text-white">Новый клиент</h3>
            <p className="mt-1 text-sm text-gray-400">Зарегистрировать нового клиента</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => router.push("/schedule/group")}
          className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-left shadow-lg backdrop-blur-md transition hover:border-[#003F93]/40 hover:bg-white/[0.07]"
        >
          <span className="text-3xl" aria-hidden>
            📝
          </span>
          <div>
            <h3 className="font-semibold text-white">Новая запись</h3>
            <p className="mt-1 text-sm text-gray-400">Записать клиента на занятие</p>
          </div>
        </button>

        <Link
          href="/schedule/group"
          className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-left shadow-lg backdrop-blur-md transition hover:border-[#003F93]/40 hover:bg-white/[0.07]"
        >
          <span className="text-3xl" aria-hidden>
            📅
          </span>
          <div>
            <h3 className="font-semibold text-white">Расписание занятий</h3>
            <p className="mt-1 text-sm text-gray-400">Групповые и персональные слоты</p>
          </div>
        </Link>
      </div>

      {/* Клиенты в клубе — карточки как в Nuxt */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-lg backdrop-blur-md md:p-6">
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-lg font-semibold text-white">Клиенты в клубе</h2>
          <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#003F93] px-2 text-xs font-bold text-white">
            {inClub.length}
          </span>
        </div>

        {inClub.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center text-gray-500">
            <span className="text-4xl" aria-hidden>
              👥
            </span>
            <p>В клубе нет клиентов</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {inClub.map((c) => (
              <li
                key={c.id}
                className="flex flex-col gap-4 rounded-xl border border-white/10 bg-black/20 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-lg font-semibold text-white">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <Link href={`/clients/${c.id}?from=reception`} className="font-medium text-white hover:underline">
                      {c.name}
                    </Link>
                    <div className="mt-2 space-y-1 text-sm text-gray-400">
                      <div>
                        <span className="text-gray-500">Абонемент: </span>
                        <span className="text-gray-200">{c.membership || "Не указан"}</span>
                        {c.validUntilTime ? (
                          <span className="text-gray-500">
                            {" "}
                            (до {c.validUntilTime})
                          </span>
                        ) : null}
                      </div>
                      <div>
                        <span className="text-gray-500">Время прохода: </span>
                        <span className="text-gray-200">{formatPassTime(c.checkInTime)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 justify-end sm:ml-auto">
                  <button
                    type="button"
                    className="rounded-lg bg-red-500/20 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/30"
                    onClick={() => checkOut(c)}
                  >
                    Выход
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Записи на сегодня — мок как в Nuxt */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-lg backdrop-blur-md md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">Записи на сегодня</h2>
          <button
            type="button"
            onClick={() => toggleTodayFilter()}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-gray-200 transition hover:bg-white/10"
          >
            <FilterFunnelIcon className="size-4 text-gray-400" />
            <span>{TODAY_FILTER_LABELS[todayFilter] ?? todayFilter}</span>
          </button>
        </div>

        {filteredTodayBookings.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center text-gray-500">
            <span className="text-4xl" aria-hidden>
              📅
            </span>
            <p>Нет записей на сегодня</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {filteredTodayBookings.map((b) => (
              <li
                key={b.id}
                className={`flex flex-col gap-4 rounded-xl border border-white/10 bg-black/20 p-4 lg:flex-row lg:items-center ${
                  b.status === "completed" ? "border-emerald-500/20" : ""
                } ${b.status === "cancelled" ? "border-red-500/25 opacity-90" : ""}`}
              >
                <div className="shrink-0 text-lg font-semibold text-[#7ab0ff] lg:w-16">
                  {formatBookingTime(b.time)}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <Link
                      href={`/clients/${b.clientId}?from=reception`}
                      className="font-medium text-white hover:underline"
                    >
                      {b.clientName}
                    </Link>
                    <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs text-gray-300">{b.type}</span>
                  </div>
                  <div className="flex flex-col gap-0.5 text-sm text-gray-400">
                    <span>Тренер: {b.trainerName}</span>
                    {b.notes ? <span className="text-gray-500">{b.notes}</span> : null}
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">
                  {b.status === "scheduled" ? (
                    <>
                      <button
                        type="button"
                        className="rounded-lg bg-emerald-600/90 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-600"
                        onClick={() => markBookingCompleted(b.id)}
                      >
                        Отметить
                      </button>
                      <button
                        type="button"
                        className="rounded-lg bg-red-500/25 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/35"
                        onClick={() => cancelBookingRecord(b.id)}
                      >
                        Отменить
                      </button>
                    </>
                  ) : null}
                  {b.status === "completed" ? (
                    <span className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300">
                      Завершено
                    </span>
                  ) : null}
                  {b.status === "cancelled" ? (
                    <span className="rounded-lg bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-300">
                      Отменено
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Ожидающие клиенты — мок как в Nuxt */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-lg backdrop-blur-md md:p-6">
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-lg font-semibold text-white">Ожидающие клиенты</h2>
          <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#003F93] px-2 text-xs font-bold text-white">
            {waitingClients.length}
          </span>
        </div>

        {waitingClients.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center text-gray-500">
            <span className="text-4xl" aria-hidden>
              ⏳
            </span>
            <p>Нет ожидающих клиентов</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {waitingClients.map((w) => (
              <li
                key={w.id}
                className="flex flex-col gap-4 rounded-xl border border-white/10 bg-black/20 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <Link href={`/clients/${w.clientId}?from=reception`} className="font-medium text-white hover:underline">
                    {w.clientName}
                  </Link>
                  <p className="mt-1 text-sm text-gray-400">Ожидает: {formatWaitingTimeRu(w.waitingSince)}</p>
                </div>
                <div className="flex shrink-0 sm:ml-auto">
                  <button
                    type="button"
                    className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-gray-200 transition hover:bg-white/10"
                    onClick={() => callWaitingClient(w.id)}
                  >
                    Вызвать
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {scanModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal
          onClick={() => setScanModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#14151a] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Сканирование QR-кода</h2>
              <button
                type="button"
                className="text-2xl leading-none text-gray-500 hover:text-white"
                onClick={() => setScanModalOpen(false)}
              >
                ×
              </button>
            </div>
            <p className="text-sm text-gray-400">
              В мок-режиме камера и сканер не подключаются. В бою здесь будет предпросмотр с камеры и обработка QR.
            </p>
            <button
              type="button"
              className="mt-6 w-full rounded-xl border border-white/15 py-2 text-sm text-gray-200 hover:bg-white/10"
              onClick={() => setScanModalOpen(false)}
            >
              Закрыть
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
