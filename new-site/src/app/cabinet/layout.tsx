import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Личный кабинет — Sportmax",
  description: "Личный кабинет клиента фитнес-клуба Sportmax",
};

export default function CabinetLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#1B1C24]">
      {children}
    </main>
  );
}
