"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Users, Check, MessageCircle } from "lucide-react";
import { usePersonalTrainingStore } from "@/stores/personalTrainingStore";
import { getTrainerById } from "@/lib/trainersData";

const defaultRecommendations = [
  "Разминайтесь 5–10 минут перед каждой тренировкой",
  "Пейте воду до, во время и после занятий",
  "Соблюдайте интервал 48 часов между силовыми тренировками одних групп мышц",
  "Делайте растяжку после тренировки — это ускорит восстановление",
  "Спите не менее 7 часов для лучших результатов",
];

const annaRecommendations = [
  "Практикуйте йогу минимум 2 раза в неделю для устойчивого прогресса",
  "Утром выполняйте лёгкую разминку и несколько асан на гибкость",
  "После тренировки обязательно делайте шавасану 5–10 минут",
  "Избегайте плотного приёма пищи за 1,5–2 часа до занятия",
  "Сообщите тренеру о любых травмах или дискомфорте до начала",
];

export default function TrainerRecommendationsPage() {
  const { package: personalPackage } = usePersonalTrainingStore();
  const trainer = personalPackage ? getTrainerById(personalPackage.trainerId) : null;
  const recommendations = trainer?.name === "Анна Петрова" ? annaRecommendations : defaultRecommendations;

  return (
    <div className="p-4 pb-24 lg:p-8">
      <Link
        href="/cabinet/dashboard/profile"
        className="mb-4 inline-flex items-center gap-2 text-gray-400 transition hover:text-white"
      >
        <ChevronLeft className="size-5" />
        Назад в профиль
      </Link>

      <div className="mb-6 flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-xl bg-[#003F93]/20">
          <Users className="size-6 text-[#003F93]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Рекомендации тренера
          </h1>
          <p className="text-sm text-gray-400">
            Советы для эффективных тренировок
          </p>
        </div>
      </div>

      {/* Ваш тренер */}
      {trainer && (
        <Link
          href={`/cabinet/dashboard/trainers/${trainer.id}`}
          className="mb-8 flex gap-4 overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-white/20 hover:bg-white/10"
        >
          <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-[#25262e]">
            <Image
              src={`https://picsum.photos/seed/${trainer.photoSeed}/200/200`}
              alt={trainer.name}
              fill
              className="object-cover"
              sizes="64px"
              unoptimized
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-gray-400">Ваш тренер</p>
            <p className="font-semibold text-white">{trainer.name}</p>
            <p className="mt-1 text-sm text-[#003F93]">
              Рекомендации для занятий {trainer.specialization.toLowerCase()}
            </p>
            <span className="mt-2 inline-block text-sm text-[#003F93]">
              Подробнее о тренере →
            </span>
          </div>
        </Link>
      )}

      {/* Рекомендации */}
      <section className="mb-8 rounded-xl border border-white/10 bg-white/5 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          {trainer ? "Рекомендации от вашего тренера" : "Общие рекомендации"}
        </h2>
        <ul className="space-y-3">
          {recommendations.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-gray-300">
              <Check className="mt-0.5 size-5 shrink-0 text-emerald-400" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* Нет тренера */}
      {!trainer && (
        <div className="rounded-xl border border-[#003F93]/30 bg-[#003F93]/10 p-5">
          <p className="text-sm text-gray-300">
            Выберите персонального тренера, чтобы получать индивидуальные рекомендации под ваши цели и уровень подготовки.
          </p>
          <Link
            href="/cabinet/dashboard/trainers"
            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-[#003F93] hover:underline"
          >
            <MessageCircle className="size-4" />
            Выбрать тренера
          </Link>
        </div>
      )}
    </div>
  );
}
