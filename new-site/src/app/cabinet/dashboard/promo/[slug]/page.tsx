import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Sparkles, Target, Users } from "lucide-react";

const promoContent: Record<
  string,
  { title: string; subtitle: string; icon: typeof Sparkles; description: string[]; features?: string[]; cta: string }
> = {
  "smart-start": {
    title: "Smart Start",
    subtitle: "Начни с персональной тренировки",
    icon: Sparkles,
    description: [
      "Программа Smart Start создана для тех, кто только начинает свой путь в фитнесе или хочет получить максимальный результат с первого занятия.",
      "Персональный тренер составит индивидуальный план, учтёт ваши цели, ограничения по здоровью и уровень подготовки. Вы познакомитесь с оборудованием зала и освоите правильную технику упражнений.",
    ],
    features: [
      "Первая персональная тренировка со скидкой 30%",
      "Тестирование состава тела",
      "Индивидуальный план на первый месяц",
    ],
    cta: "Записаться на Smart Start",
  },
  "sportmax-challenge": {
    title: "#SportmaxChallenge",
    subtitle: "Челлендж 100 дней",
    icon: Target,
    description: [
      "100 дней — это время, за которое можно сформировать привычку и увидеть реальные изменения. Челлендж объединяет участников клуба в общую цель: регулярные тренировки и здоровый образ жизни.",
      "Каждую неделю — новые задания и чекины. Делитесь прогрессом в соцсетях с хештегом #SportmaxChallenge и получайте призы от клуба.",
    ],
    features: [
      "Еженедельные задания и чекины",
      "Призы за участие и достижения",
      "Поддержка сообщества и тренеров",
    ],
    cta: "Присоединиться к челленджу",
  },
  "guest-visit": {
    title: "Гостевой визит",
    subtitle: "Приведи друга",
    icon: Users,
    description: [
      "Пригласите друга в Sportmax — и оба получите бонусы. Ваш друг может посетить клуб по гостевому визиту и познакомиться с залами, групповыми занятиями и атмосферой.",
      "После гостевого визита, если друг оформит абонемент, вы получите бесплатное персональное занятие или скидку на продление абонемента.",
    ],
    features: [
      "1 гостевой визит в месяц для держателей абонемента",
      "Бесплатное ПТ или скидка при оформлении абонемента другом",
      "Друг занимается со скидкой на первое посещение",
    ],
    cta: "Оформить гостевой визит",
  },
};

export default async function PromoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = promoContent[slug];

  if (!content) {
    notFound();
  }

  const Icon = content.icon;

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
          <Icon className="size-8 text-white" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
          {content.title}
        </h1>
        <p className="mt-1 text-white/90">{content.subtitle}</p>
      </div>

      <div className="space-y-6">
        {content.description.map((p, i) => (
          <p key={i} className="text-gray-300">
            {p}
          </p>
        ))}

        {content.features && (
          <div className="rounded-xl border border-white/10 bg-white/5 p-6">
            <h2 className="mb-4 font-semibold text-white">Что включено</h2>
            <ul className="space-y-2">
              {content.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-gray-300">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#003F93]" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        )}

        <Link
          href="/cabinet/dashboard/trainers"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#003F93] py-4 font-medium text-white transition hover:bg-[#055ED5]"
        >
          {content.cta}
        </Link>
      </div>
    </div>
  );
}
