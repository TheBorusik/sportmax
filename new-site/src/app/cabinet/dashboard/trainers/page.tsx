"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { User, Search, Heart, ChevronRight, Star } from "lucide-react";
import { trainerToLegacyTrainer } from "@/lib/cabinetUi";
import type { Trainer as LegacyTrainer } from "@/lib/trainersData";
import { groupTrainers, personalTrainers } from "@/lib/trainersData";
import type { Trainer as WsTrainer } from "@/lib/ws-api-models";
import { useApi } from "@/lib/ws-api";

export default function TrainersPage() {
  const api = useApi();
  const [search, setSearch] = useState("");
  const [personal, setPersonal] = useState<LegacyTrainer[]>(personalTrainers);
  const [group, setGroup] = useState<LegacyTrainer[]>(groupTrainers);

  useEffect(() => {
    if (!api) return;
    let alive = true;
    api
      .trainerGetAll({ Limit: 500 })
      .then((res) => {
        if (!alive) return;
        const rows = (res?.Trainers ?? [])
          .map((t) => trainerToLegacyTrainer(t as WsTrainer, Number((t as WsTrainer).Id)))
          .filter((x): x is LegacyTrainer => x != null);
        const p = rows.filter((x) => x.isPersonal);
        const g = rows.filter((x) => !x.isPersonal);
        setPersonal(p.length > 0 ? p : personalTrainers);
        setGroup(g.length > 0 ? g : groupTrainers);
      })
      .catch(() => {
        if (!alive) return;
        setPersonal(personalTrainers);
        setGroup(groupTrainers);
      });
    return () => {
      alive = false;
    };
  }, [api]);

  const filteredPersonal = useMemo(() => {
    const s = search.toLowerCase();
    return personal.filter((t) => t.name.toLowerCase().includes(s) || t.specialization.toLowerCase().includes(s));
  }, [personal, search]);

  const filteredGroup = useMemo(() => {
    const s = search.toLowerCase();
    return group.filter((t) => t.name.toLowerCase().includes(s) || t.specialization.toLowerCase().includes(s));
  }, [group, search]);

  return (
    <div className="p-4 pb-20 lg:p-8">
      <h1 className="mb-4 text-2xl font-bold text-white sm:text-3xl">
        Тренерский состав
      </h1>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-500" />
        <input
          type="search"
          placeholder="Поиск"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-white placeholder-gray-500 outline-none transition focus:border-[#003F93]/50"
        />
      </div>

      {/* Персональные тренеры */}
      <section className="mb-8">
        <Link
          href="#"
          className="mb-4 flex items-center justify-between"
        >
          <h2 className="text-lg font-semibold text-white">
            Персональные тренеры
          </h2>
          <ChevronRight className="size-5 text-gray-500" />
        </Link>
        <div className="flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-2 lg:overflow-visible">
          {filteredPersonal.map((trainer) => (
            <Link
              key={trainer.id}
              href={`/cabinet/dashboard/trainers/${trainer.id}`}
              className="flex w-72 shrink-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-white/5 transition hover:border-white/20 lg:w-auto"
            >
              <div className="relative flex h-40 items-center justify-center bg-[#25262e]">
                <User className="size-16 text-white/30" />
                <button
                  type="button"
                  onClick={(e) => e.preventDefault()}
                  className="absolute right-3 top-3 rounded-full p-2 text-gray-400 transition hover:bg-white/10 hover:text-red-400"
                  aria-label="В избранное"
                >
                  <Heart className="size-5" />
                </button>
                <span className="absolute bottom-3 left-3 rounded-lg bg-white/10 px-2 py-1 text-xs text-white">
                  Стаж {trainer.experience}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-semibold text-white">{trainer.name}</h3>
                <p className="text-sm text-[#003F93]">{trainer.specialization}</p>
                {trainer.price && (
                  <p className="mt-2 text-lg font-bold text-white">
                    от {trainer.price} ₽ тренировка
                  </p>
                )}
                <div className="mt-2 flex items-center gap-1 text-amber-400">
                  <Star className="size-4 fill-current" />
                  <span className="text-sm text-white">
                    {trainer.rating} • {trainer.reviews} отзыва
                  </span>
                </div>
                <span className="mt-3 block w-full rounded-lg bg-[#003F93] py-2 text-center text-sm font-medium text-white transition hover:bg-[#055ED5]">
                  Записаться
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Banner — Курсы фитнес-тренера */}
      <Link
        href="#"
        className="mb-8 flex h-32 overflow-hidden rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 sm:h-40"
      >
        <div className="flex flex-1 flex-col justify-center p-6">
          <h3 className="text-lg font-bold uppercase text-white">
            Курсы фитнес-тренера в Sportmax Академии
          </h3>
        </div>
        <div className="hidden w-1/4 bg-white/10 sm:block" />
      </Link>

      {/* Тренеры групповых программ */}
      <section>
        <Link
          href="#"
          className="mb-4 flex items-center justify-between"
        >
          <h2 className="text-lg font-semibold text-white">
            Тренеры групповых программ
          </h2>
          <ChevronRight className="size-5 text-gray-500" />
        </Link>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {filteredGroup.map((trainer) => (
            <Link
              key={trainer.id}
              href={`/cabinet/dashboard/trainers/${trainer.id}`}
              className="flex shrink-0 flex-col items-center transition hover:opacity-90"
            >
              <div className="relative">
                <div className="flex size-24 items-center justify-center rounded-full bg-[#25262e]">
                  <User className="size-10 text-white/30" />
                </div>
                <button
                  type="button"
                  onClick={(e) => e.preventDefault()}
                  className="absolute -right-1 -top-1 rounded-full bg-[#1B1C24] p-1.5 text-gray-400 transition hover:text-red-400"
                  aria-label="В избранное"
                >
                  <Heart className="size-3.5" />
                </button>
              </div>
              <p className="mt-2 text-center text-sm font-medium text-white">
                {trainer.name}
              </p>
              <p className="text-center text-xs text-gray-400">
                {trainer.specialization}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
