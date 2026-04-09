"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useWebSocket } from "@theborusik/ws-react";
import {
  LayoutDashboard,
  Calendar,
  CreditCard,
  ClipboardList,
  User,
  QrCode,
  LogOut,
  Users,
  ShoppingBag,
} from "lucide-react";
import { HeaderOnline } from "@/components/layout/Header/HeaderOnline";
import { HeaderNav } from "@/components/layout/Header/HeaderNav";
import { publicAssetPath } from "@/lib/public-asset-path";

const PHONE = "+7 495 120-36-39";
const PEOPLE_IN_CLUB = 5;

const navItems = [
  { href: "/cabinet/dashboard", icon: LayoutDashboard, label: "Главная" },
  { href: "/cabinet/dashboard/schedule", icon: Calendar, label: "Расписание" },
  { href: "/cabinet/dashboard/trainers", icon: Users, label: "Тренерский состав" },
  { href: "/cabinet/dashboard/subscription", icon: CreditCard, label: "Абонемент" },
  { href: "/cabinet/dashboard/shop", icon: ShoppingBag, label: "Магазин" },
  { href: "/cabinet/dashboard/visits", icon: ClipboardList, label: "Мои посещения" },
  { href: "/cabinet/dashboard/qr", icon: QrCode, label: "QR-код" },
  { href: "/cabinet/dashboard/profile", icon: User, label: "Профиль" },
];

export default function CabinetDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, ws } = useWebSocket();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/cabinet");
    }
  }, [isAuthenticated, router]);

  const handleLogout = async () => {
    try {
      await ws?.logout();
    } finally {
      router.replace("/cabinet");
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Cabinet Header — фиксирован сверху при скролле */}
      <header className="fixed top-0 left-0 right-0 z-40 flex h-20 min-w-0 items-center justify-between gap-2 overflow-hidden border-b border-white/10 bg-[#1B1C24] px-4 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-4 lg:gap-10">
          <Link href="/" className="flex items-center">
            <Image
              src={publicAssetPath("/logo.svg")}
              alt="Sportmax"
              width={140}
              height={32}
              unoptimized
              className="h-8 w-auto"
            />
          </Link>
          <div className="hidden items-center lg:flex">
            <HeaderOnline count={PEOPLE_IN_CLUB} />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <Link
            href={`tel:${PHONE.replace(/\s/g, "")}`}
            className="hidden text-white sm:block md:text-lg"
          >
            +7 <span className="text-[#003F93]">495</span> 120-36-39
          </Link>
          <div className="flex items-center lg:hidden">
            <HeaderOnline count={PEOPLE_IN_CLUB} alwaysVisible />
          </div>
          <HeaderNav />
        </div>
      </header>
      <div className="flex flex-1 pt-20">
        {/* Sidebar */}
        <aside
          className={`fixed left-0 z-30 flex h-[calc(100vh-5rem)] w-64 flex-col border-r border-white/10 bg-[#14151a] ${
            mobileMenuOpen
              ? "top-0 h-screen flex"
              : "top-20 hidden lg:flex"
          }`}
        >
          <nav className="flex-1 space-y-1 p-4 pt-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium uppercase transition-colors ${
                  isActive
                    ? "bg-[#003F93] text-white"
                    : "text-gray-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon className="size-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-4">
          <button
            onClick={handleLogout}
            type="button"
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut className="size-5" />
            Выйти
          </button>
          </div>
        </aside>

        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Закрыть меню"
            className="fixed inset-0 z-20 bg-black/50 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-white/10 bg-[#14151a] py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
        {navItems.slice(0, 5).map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-3 py-2 text-xs ${
                isActive ? "text-[#003F93]" : "text-gray-500"
              }`}
            >
              <item.icon className="size-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Main content */}
      <div className="min-w-0 flex-1 overflow-x-hidden lg:pl-64">
        {children}
      </div>
      </div>
    </div>
  );
}
