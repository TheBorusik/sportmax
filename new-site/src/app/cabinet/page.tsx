import type { Metadata } from "next";
import { CabinetPageClient } from "@/components/cabinet/CabinetPageClient";

export const metadata: Metadata = {
  title: "Личный кабинет — Sportmax",
  description: "Личный кабинет клиента фитнес-клуба Sportmax",
};

/**
 * Страница авторизации в личный кабинет
 */
export default function CabinetPage() {
  return (
    <main className="min-h-screen bg-[#1B1C24] px-8 py-12 pt-28 md:px-6 lg:px-[60px]">
      <CabinetPageClient />
    </main>
  );
}
