"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, Sparkles } from "lucide-react";
import { promoDetailFallbackForSlug } from "@/lib/cabinetUi";
import { useApi } from "@/lib/ws-api";

export default function PromoDetailPage() {
  const params = useParams();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  if (!slug) {
    return (
      <div className="p-4 pb-24 lg:p-8">
        <p className="text-gray-400">Некорректная ссылка.</p>
      </div>
    );
  }
  return <PromoDetailLoaded key={slug} slug={slug} />;
}

function PromoDetailLoaded({ slug }: { slug: string }) {
  const api = useApi();
  const fallback = useMemo(() => promoDetailFallbackForSlug(slug), [slug]);

  const [pack, setPack] = useState<{
    title: string;
    description: string;
    active?: boolean;
  } | null>(null);
  const [fetchDone, setFetchDone] = useState(false);

  useEffect(() => {
    if (!api) return;
    let alive = true;
    api
      .promoQuery({ Slug: slug, Limit: 5 })
      .then((r) => {
        if (!alive) return;
        const promo = r?.Promos?.[0];
        if (promo?.Title) {
          setPack({
            title: String(promo.Title),
            description: String(promo.Description ?? ""),
            active: promo.IsActive === false ? false : true,
          });
        } else {
          setPack(null);
        }
      })
      .catch(() => {
        if (!alive) return;
        setPack(null);
      })
      .finally(() => {
        if (alive) setFetchDone(true);
      });
    return () => {
      alive = false;
    };
  }, [api, slug]);

  const resolved = useMemo(() => {
    if (!api) {
      return fallback
        ? { title: fallback.title, description: fallback.description, active: true as boolean | undefined }
        : null;
    }
    if (!fetchDone) return undefined;
    if (pack) return pack;
    if (fallback) {
      return { title: fallback.title, description: fallback.description, active: true as boolean | undefined };
    }
    return null;
  }, [api, fetchDone, pack, fallback]);

  if (resolved === undefined) {
    return (
      <div className="p-4 pb-24 lg:p-8">
        <p className="text-gray-400">Загрузка…</p>
      </div>
    );
  }

  if (!resolved) {
    return (
      <div className="p-4 pb-24 lg:p-8">
        <Link
          href="/cabinet/dashboard"
          className="mb-4 inline-flex items-center gap-2 text-gray-400 transition hover:text-white"
        >
          <ChevronLeft className="size-5" />
          На главную
        </Link>
        <p className="text-gray-400">Акция не найдена или недоступна.</p>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24 lg:p-8">
      <Link
        href="/cabinet/dashboard"
        className="mb-4 inline-flex items-center gap-2 text-gray-400 transition hover:text-white"
      >
        <ChevronLeft className="size-5" />
        На главную
      </Link>

      <div className="mb-8 rounded-xl bg-gradient-to-br from-[#003F93] to-[#055ED5] p-8">
        <div className="flex size-16 items-center justify-center rounded-xl bg-white/20">
          <Sparkles className="size-8 text-white" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl">{resolved.title}</h1>
        {resolved.active === false ? <p className="mt-1 text-amber-200/90">Акция неактивна</p> : null}
      </div>

      <div className="space-y-6">
        {resolved.description ? (
          <p className="whitespace-pre-wrap text-gray-300">{resolved.description}</p>
        ) : (
          <p className="text-gray-500">Описание уточняется.</p>
        )}

        <Link
          href="/cabinet/dashboard/trainers"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#003F93] py-4 font-medium text-white transition hover:bg-[#055ED5]"
        >
          Записаться
        </Link>
      </div>
    </div>
  );
}
