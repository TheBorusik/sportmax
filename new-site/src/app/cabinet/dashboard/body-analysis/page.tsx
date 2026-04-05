"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Dumbbell } from "lucide-react";
import { BodyModel3DScene } from "@/components/cabinet/BodyModel3DScene";
import {
  bodyAnalysisCompositionFallback,
  type CabinetBodyComposition,
} from "@/lib/cabinetUi";
import { useApi } from "@/lib/ws-api";
import { mapGenderFromApi } from "@/lib/gender";

export type BodyComposition = CabinetBodyComposition;

/** Горизонтальная шкала в стиле InBody: недостаток | норма | превышение */
function MetricBar({
  label,
  value,
  unit,
  min,
  normMin,
  normMax,
  max,
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  normMin: number;
  normMax: number;
  max: number;
}) {
  const total = max - min;
  const lowW = ((normMin - min) / total) * 100;
  const normW = ((normMax - normMin) / total) * 100;
  const highW = ((max - normMax) / total) * 100;

  let pos = ((value - min) / total) * 100;
  pos = Math.max(0, Math.min(100, pos));

  let status: "low" | "norm" | "high" = "norm";
  if (value < normMin) status = "low";
  else if (value > normMax) status = "high";

  const statusColors = {
    low: "bg-amber-500/80",
    norm: "bg-emerald-500/80",
    high: "bg-rose-500/80",
  };
  const statusLabels = {
    low: "Недостаток",
    norm: "Норма",
    high: "Превышение",
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-gray-400">{label}</span>
        <span className="text-base font-bold text-white">
          {value}
          <span className="ml-0.5 text-sm font-normal text-gray-400">{unit}</span>
        </span>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="bg-amber-500/30 transition-all"
          style={{ width: `${lowW}%` }}
        />
        <div
          className="bg-emerald-500/30 transition-all"
          style={{ width: `${normW}%` }}
        />
        <div
          className="bg-rose-500/30 transition-all"
          style={{ width: `${highW}%` }}
        />
      </div>
      <div className="relative h-1.5 -mt-1">
        <div
          className={`absolute top-0 h-3 w-0.5 -translate-x-1/2 rounded-full ${statusColors[status]} shadow-lg`}
          style={{ left: `${pos}%` }}
        />
      </div>
      <p className={`text-xs ${status === "norm" ? "text-emerald-400" : status === "low" ? "text-amber-400" : "text-rose-400"}`}>
        {statusLabels[status]}
      </p>
    </div>
  );
}

function BodyAnalysisPageInner() {
  const api = useApi();
  const [serverComp, setServerComp] = useState<BodyComposition | null>(null);
  const [viewerGender, setViewerGender] = useState<"male" | "female">("male");
  const [analysisReady, setAnalysisReady] = useState(false);
  const fetchGen = useRef(0);

  const effectiveServer = api ? serverComp : null;

  const comp = useMemo((): BodyComposition | null => {
    if (effectiveServer) return effectiveServer;
    if (!api) return bodyAnalysisCompositionFallback;
    if (!analysisReady) return null;
    return bodyAnalysisCompositionFallback;
  }, [effectiveServer, api, analysisReady]);

  const isDemoComposition = effectiveServer == null && comp != null;

  useEffect(() => {
    if (!api) return;
    const g = ++fetchGen.current;
    let alive = true;
    api
      .userBodyAnalysisQuery({ Limit: 1 })
      .then((r) => {
        if (!alive || g !== fetchGen.current) return;
        const item = (r?.Items ?? [])[0];
        if (!item) {
          setServerComp(null);
          return;
        }
        setViewerGender(mapGenderFromApi(item.Gender));
        setServerComp({
          weight: Number(item.Weight),
          height: Number(item.Height),
          bodyFat: Number(item.BodyFat),
          muscleMass: Number(item.MuscleMass),
          water: Number(item.Water),
          boneMass: Number(item.BoneMass),
          visceralFat: Number(item.VisceralFat),
          bmi: Number(item.Bmi),
          date: String(item.Date).slice(0, 10),
        });
      })
      .catch(() => {
        if (!alive || g !== fetchGen.current) return;
        setServerComp(null);
      })
      .finally(() => {
        if (alive && g === fetchGen.current) setAnalysisReady(true);
      });
    return () => {
      alive = false;
    };
  }, [api]);

  const g = viewerGender;
  const idealWeight = comp ? Math.round(22 * Math.pow(comp.height / 100, 2) * 10) / 10 : 0;
  const weightToControl = comp ? Math.round((idealWeight - comp.weight) * 10) / 10 : 0;
  const fatMass = comp ? Math.round((comp.weight * comp.bodyFat) / 100 * 10) / 10 : 0;
  const targetFatMass = comp ? Math.round((idealWeight * (g === "male" ? 15 : 22) / 100) * 10) / 10 : 0;
  const fatToControl = comp ? Math.round((targetFatMass - fatMass) * 10) / 10 : 0;
  const muscleToControl = comp ? Math.round((weightToControl - fatToControl) * 10) / 10 : 0;

  return (
    <div className="p-4 pb-24 lg:p-8">
      <Link
        href="/cabinet/dashboard"
        className="mb-4 inline-flex items-center gap-2 text-gray-400 transition hover:text-white"
      >
        <ChevronLeft className="size-5" />
        Назад
      </Link>

      <div className="mb-6 flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-xl bg-[#003F93]/20">
          <Dumbbell className="size-6 text-[#003F93]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Анализ тела
          </h1>
          <p className="text-sm text-gray-400">
            Состав тела и параметры
          </p>
          {isDemoComposition ? (
            <p className="mt-1 text-xs text-amber-200/80">
              Показан пример замера{api ? "" : " — войдите в кабинет для данных с сервера"}.
            </p>
          ) : null}
        </div>
      </div>

      {/* 3D модель и анализ в стиле InBody */}
      <section className="animate-body-model mb-8 overflow-hidden rounded-xl border border-white/10 bg-white/5">
        <div className="flex flex-col lg:flex-row">
          {/* 3D модель — канвас на весь блок */}
          <div className="flex min-h-[400px] shrink-0 basis-full items-stretch border-b border-white/10 bg-[#0d0e14]/50 lg:basis-auto lg:min-w-[380px] lg:min-h-[500px]">
            <BodyModel3DScene gender={viewerGender} />
          </div>

          {/* Параметры как на бумаге */}
          {api && !comp ? (
            <div className="flex flex-1 items-center justify-center p-6 text-sm text-gray-500">
              Загрузка данных анализа…
            </div>
          ) : null}
          {comp ? (
            <div className="flex-1 p-6">
              {/* Персональные данные */}
              <div className="mb-6 grid grid-cols-2 gap-4 border-b border-white/10 pb-6 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-gray-500">Рост</p>
                  <p className="font-semibold text-white">{comp.height} см</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Вес</p>
                  <p className="font-semibold text-white">{comp.weight} кг</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">ИМТ</p>
                  <p className="font-semibold text-white">{comp.bmi} кг/м²</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Дата замера</p>
                  <p className="font-semibold text-white">
                    {new Date(comp.date).toLocaleDateString("ru-RU")}
                  </p>
                </div>
              </div>

              {/* Анализ соотношения мышцы-жир */}
              <div className="mb-6">
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
                  Анализ соотношения мышцы–жир
                </h3>
                <div className="space-y-5">
                  <MetricBar
                    label="Вес"
                    value={comp.weight}
                    unit="кг"
                    min={comp.height < 170 ? 45 : 50}
                    normMin={Math.round(18.5 * Math.pow(comp.height / 100, 2))}
                    normMax={Math.round(25 * Math.pow(comp.height / 100, 2))}
                    max={comp.height < 170 ? 95 : 110}
                  />
                  <MetricBar
                    label="Масса скелетной мускулатуры"
                    value={comp.muscleMass}
                    unit="кг"
                    min={15}
                    normMin={g === "male" ? 28 : 18}
                    normMax={g === "male" ? 38 : 28}
                    max={g === "male" ? 50 : 38}
                  />
                  <MetricBar
                    label="Содержание жира в теле"
                    value={fatMass}
                    unit="кг"
                    min={5}
                    normMin={g === "male" ? 8 : 10}
                    normMax={g === "male" ? 18 : 20}
                    max={g === "male" ? 35 : 30}
                  />
                </div>
              </div>

              {/* Анализ ожирения */}
              <div className="mb-6">
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
                  Анализ ожирения
                </h3>
                <div className="grid gap-5 sm:grid-cols-2">
                  <MetricBar
                    label="ИМТ"
                    value={comp.bmi}
                    unit="кг/м²"
                    min={14}
                    normMin={18.5}
                    normMax={25}
                    max={35}
                  />
                  <MetricBar
                    label="Процентное содержание жира"
                    value={comp.bodyFat}
                    unit="%"
                    min={5}
                    normMin={g === "male" ? 10 : 18}
                    normMax={g === "male" ? 20 : 28}
                    max={g === "male" ? 40 : 45}
                  />
                </div>
              </div>

              {/* Контроль веса */}
              <div className="mb-6 rounded-lg border border-[#003F93]/30 bg-[#003F93]/10 p-4">
                <h3 className="mb-3 text-sm font-semibold text-white">
                  Контроль веса
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs text-gray-500">Идеальный вес</p>
                    <p className="font-bold text-white">{idealWeight} кг</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Контроль веса</p>
                    <p className={`font-bold ${weightToControl === 0 ? "text-emerald-400" : "text-amber-400"}`}>
                      {weightToControl > 0 ? "+" : ""}{weightToControl} кг
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Контроль жира</p>
                    <p className={`font-bold ${fatToControl === 0 ? "text-emerald-400" : fatToControl < 0 ? "text-amber-400" : "text-emerald-400"}`}>
                      {fatToControl > 0 ? "+" : ""}{fatToControl} кг
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Контроль мышц</p>
                    <p className={`font-bold ${muscleToControl === 0 ? "text-emerald-400" : "text-[#003F93]"}`}>
                      {muscleToControl > 0 ? "+" : ""}{muscleToControl} кг
                    </p>
                  </div>
                </div>
              </div>

              {/* Дополнительные параметры — вода, кости, висцеральный жир */}
              <div className="flex flex-wrap gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Вода </span>
                  <span className="font-medium text-white">{comp.water}%</span>
                </div>
                <div>
                  <span className="text-gray-500">Костная масса </span>
                  <span className="font-medium text-white">{comp.boneMass} кг</span>
                </div>
                <div>
                  <span className="text-gray-500">Висцеральный жир </span>
                  <span className={`font-medium ${comp.visceralFat <= 12 ? "text-emerald-400" : "text-amber-400"}`}>
                    {comp.visceralFat} (норма 1–12)
                  </span>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Расшифровка ИМТ */}
      <section className="rounded-xl border border-white/10 bg-white/5 p-6">
        <h2 className="mb-3 text-base font-semibold text-white">
          Нормы ИМТ
        </h2>
        <div className="space-y-2 text-sm text-gray-400">
          <p>• До 18,5 — недостаток массы тела</p>
          <p>• 18,5–24,9 — норма</p>
          <p>• 25–29,9 — избыточный вес</p>
          <p>• От 30 — ожирение</p>
        </div>
        <p className="mt-4 text-sm text-gray-500">
          Точный анализ состава тела можно пройти на биоимпедансном анализаторе в клубе. Запишитесь у администратора.
        </p>
      </section>
    </div>
  );
}

export default function BodyAnalysisPage() {
  const api = useApi();
  return <BodyAnalysisPageInner key={api ? "in" : "out"} />;
}
