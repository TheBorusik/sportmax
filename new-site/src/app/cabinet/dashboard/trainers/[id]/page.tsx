import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, ChevronLeft } from "lucide-react";
import { getTrainerById } from "@/lib/trainersData";

export default async function TrainerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const trainer = getTrainerById(parseInt(id, 10));

  if (!trainer) {
    notFound();
  }

  const mainPhoto = `https://picsum.photos/seed/${trainer.photoSeed}/800/500`;
  const galleryPhotos = trainer.gallerySeeds.map(
    (seed, i) => `https://picsum.photos/seed/${seed}/400/300`
  );

  return (
    <div className="p-4 pb-24 lg:p-8">
      <Link
        href="/cabinet/dashboard/trainers"
        className="mb-4 inline-flex items-center gap-2 text-gray-400 transition hover:text-white"
      >
        <ChevronLeft className="size-5" />
        Назад к тренерам
      </Link>

      <div className="space-y-6">
        {/* Заголовок и основное фото */}
        <header>
          <div className="relative mb-4 aspect-[16/9] overflow-hidden rounded-2xl bg-[#25262e]">
            <Image
              src={mainPhoto}
              alt={trainer.name}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 800px"
              priority
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <h1 className="text-2xl font-bold text-white sm:text-3xl">
                {trainer.name}
              </h1>
              <p className="mt-1 text-[#003F93]">{trainer.specialization}</p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-white/90">
                <span className="flex items-center gap-1">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  {trainer.rating} • {trainer.reviews} отзывов
                </span>
                <span>Стаж {trainer.experience}</span>
                {trainer.price && (
                  <span className="font-semibold">от {trainer.price} ₽ / тренировка</span>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Описание */}
        <section className="rounded-xl border border-white/10 bg-white/5 p-5">
          <h2 className="mb-3 text-lg font-semibold text-white">О тренере</h2>
          <p className="text-gray-300">{trainer.description}</p>
        </section>

        {/* Галерея */}
        <section>
          <h2 className="mb-3 text-lg font-semibold text-white">Фотографии</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {galleryPhotos.map((src, i) => (
              <div
                key={i}
                className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#25262e]"
              >
                <Image
                  src={src}
                  alt={`${trainer.name} — фото ${i + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 50vw, 33vw"
                  unoptimized
                />
              </div>
            ))}
          </div>
        </section>

        {/* Отзывы */}
        <section className="rounded-xl border border-white/10 bg-white/5 p-5">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Отзывы ({trainer.trainerReviews.length})
          </h2>
          <div className="space-y-4">
            {trainer.trainerReviews.map((review) => (
              <div
                key={review.id}
                className="border-b border-white/5 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-white">{review.author}</span>
                  <span className="text-xs text-gray-500">{review.date}</span>
                </div>
                <div className="mt-1 flex items-center gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`size-4 ${i < review.rating ? "fill-current" : "text-white/20"}`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-sm text-gray-400">{review.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Кнопка записи */}
        <div className="pb-4">
          <Link
            href="/cabinet/dashboard/schedule"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#003F93] py-4 font-medium text-white transition hover:bg-[#055ED5]"
          >
            Записаться на тренировку
          </Link>
        </div>
      </div>
    </div>
  );
}
