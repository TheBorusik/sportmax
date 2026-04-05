"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Users, Check, MessageCircle } from "lucide-react";
import { trainerToLegacyTrainer, trainerRecommendationsForName } from "@/lib/cabinetUi";
import type { Trainer as WsTrainer } from "@/lib/ws-api-models";
import type { Trainer as LegacyTrainer } from "@/lib/trainersData";
import { useApi } from "@/lib/ws-api";

export default function TrainerRecommendationsPage() {
  const api = useApi();
  const [trainerId, setTrainerId] = useState<number | null>(null);
  const [legacyTrainer, setLegacyTrainer] = useState<LegacyTrainer | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!api) return;
    let alive = true;
    api
      .userPersonalTrainingPackageGet()
      .then((r) => {
        if (!alive) return;
        const pk = r.Package;
        if (!pk) {
          setTrainerId(null);
          return;
        }
        setTrainerId(Number(pk.TrainerId));
      })
      .catch(() => {
        if (!alive) return;
        setTrainerId(null);
      });
    return () => {
      alive = false;
    };
  }, [api]);

  useEffect(() => {
    if (!api || trainerId == null) return;
    let alive = true;
    api
      .trainerGet({ Id: trainerId })
      .then((r) => {
        if (!alive) return;
        const legacy = trainerToLegacyTrainer(r.Trainer as WsTrainer | undefined, trainerId);
        setLegacyTrainer(legacy);
        setAvatarUrl(r.Trainer?.AvatarUrl ? String(r.Trainer.AvatarUrl) : undefined);
      })
      .catch(() => {
        if (!alive) return;
        setLegacyTrainer(null);
        setAvatarUrl(undefined);
      });
    return () => {
      alive = false;
      setLegacyTrainer(null);
      setAvatarUrl(undefined);
    };
  }, [api, trainerId]);

  const recommendations = useMemo(
    () => trainerRecommendationsForName(legacyTrainer?.name ?? ""),
    [legacyTrainer?.name],
  );

  const photoSrc =
    avatarUrl ||
    (legacyTrainer ? `https://picsum.photos/seed/${legacyTrainer.photoSeed}/200/200` : "");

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
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Рекомендации тренера</h1>
          <p className="text-sm text-gray-400">Советы для эффективных тренировок</p>
        </div>
      </div>

      {legacyTrainer && trainerId != null ? (
        <Link
          href={`/cabinet/dashboard/trainers/${legacyTrainer.id}`}
          className="mb-8 flex gap-4 overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-white/20 hover:bg-white/10"
        >
          <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-[#25262e]">
            {photoSrc ? (
              <Image src={photoSrc} alt={legacyTrainer.name} fill className="object-cover" sizes="64px" unoptimized />
            ) : (
              <div className="flex size-full items-center justify-center text-[10px] text-gray-500">Нет фото</div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-gray-400">Ваш тренер</p>
            <p className="font-semibold text-white">{legacyTrainer.name}</p>
            {legacyTrainer.specialization ? (
              <p className="mt-1 text-sm text-[#003F93]">{legacyTrainer.specialization}</p>
            ) : (
              <p className="mt-1 text-sm text-[#003F93]">Персональные рекомендации</p>
            )}
          </div>
        </Link>
      ) : (
        <p className="mb-8 text-sm text-gray-500">
          Персональный пакет не найден — рекомендации общие. Выберите тренера в разделе «Тренерский состав».
        </p>
      )}

      <div className="space-y-4">
        {recommendations.map((text, i) => (
          <div key={i} className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
            <Check className="mt-0.5 size-5 shrink-0 text-emerald-400" />
            <p className="text-gray-300">{text}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-[#003F93]/30 bg-[#003F93]/10 p-5">
        <div className="flex items-start gap-3">
          <MessageCircle className="size-5 shrink-0 text-[#003F93]" />
          <p className="text-sm text-gray-300">
            Нужен индивидуальный план? Запишитесь на персональную тренировку в разделе «Тренерский состав».
          </p>
        </div>
      </div>
    </div>
  );
}
