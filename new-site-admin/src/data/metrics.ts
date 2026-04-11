export interface HeroMetric {
  id: number;
  caption: string;
  badge: string;
  gradient: string;
  badgeGradient: string;
  primary: { value: string; suffix?: string; caption?: string };
  secondary: { value?: string; caption?: string };
}

export const heroMetrics: HeroMetric[] = [
  {
    id: 1,
    caption: "за сегодня",
    badge: "Новые лиды",
    gradient: "linear-gradient(135deg, #f3ebff 0%, #c9ceff 100%)",
    badgeGradient: "linear-gradient(135deg, #c4cbff 0%, #aab2ff 100%)",
    primary: { value: "3" },
    secondary: { value: "Новые заявки", caption: "Статистика Лидов" },
  },
  {
    id: 2,
    caption: "До плана:",
    badge: "План месяц",
    gradient: "linear-gradient(135deg, #ffb4e6 0%, #d07bff 100%)",
    badgeGradient: "linear-gradient(135deg, #d484ff 0%, #ba6cff 100%)",
    primary: { value: "- 1 540 000 ₽" },
    secondary: { value: "План на месяц", caption: "₽ 6 200 000" },
  },
  {
    id: 3,
    caption: "26.10.2025",
    badge: "Продажи",
    gradient: "linear-gradient(135deg, #8cd4ff 0%, #5ab2ff 100%)",
    badgeGradient: "linear-gradient(135deg, #6ebbff 0%, #4aa5ff 100%)",
    primary: { value: "154 000 ₽", caption: "" },
    secondary: { value: "продажи за день", caption: "Менеджер: Александра" },
  },
  {
    id: 4,
    caption: "26.10.2025",
    badge: "Клиенты",
    gradient: "linear-gradient(135deg, #d0d9ff 0%, #b1c2ff 100%)",
    badgeGradient: "linear-gradient(135deg, #b3c4ff 0%, #9dacef 100%)",
    primary: { value: "57", suffix: "" },
    secondary: { value: "в клубе клиентов", caption: "Статистика посещений" },
  },
];

export default heroMetrics;
