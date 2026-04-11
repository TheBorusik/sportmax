"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

type NavItem = { label: string; href: string; icon: string };

const topLevel: NavItem[] = [
  { label: "Главная", href: "/", icon: "🏠" },
  { label: "Ресепшен", href: "/reception", icon: "🛎️" },
  { label: "Клиенты", href: "/clients", icon: "👥" },
  { label: "CRM", href: "/crm", icon: "💼" },
  { label: "Звонки", href: "/call", icon: "📞" },
];

const scheduleChildren: NavItem[] = [
  { label: "Групповые занятия", href: "/schedule/group", icon: "🤸" },
  { label: "Персональные занятия", href: "/schedule/personal", icon: "🏋️" },
  { label: "Записавшиеся клиенты", href: "/schedule/booked", icon: "📝" },
];

const subscriptionsChildren: NavItem[] = [
  { label: "Типы абонементов", href: "/subscriptions/types", icon: "📋" },
  { label: "Абонементы клиентов", href: "/subscriptions/clients", icon: "👥" },
];

const bottom: NavItem[] = [
  { label: "Финансы", href: "/finance", icon: "💰" },
  { label: "Отчёты", href: "/reports", icon: "📊" },
  { label: "PUSH-сообщения", href: "/push", icon: "📣" },
  { label: "Настройки", href: "/settings", icon: "⚙️" },
];

function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ item, sub }: { item: NavItem; sub?: boolean }) {
  const pathname = usePathname();
  const active = isNavActive(pathname, item.href);
  return (
    <Link
      href={item.href}
      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        sub ? "pl-2 text-xs" : "uppercase"
      } ${
        active
          ? "bg-[#003F93] text-white"
          : sub
            ? "text-gray-400 hover:bg-white/5 hover:text-white"
            : "text-gray-300 hover:bg-white/5 hover:text-white"
      }`}
    >
      <span className="text-base" aria-hidden>
        {item.icon}
      </span>
      {item.label}
    </Link>
  );
}

function CollapsibleNavSection({
  pathname,
  pathPrefix,
  title,
  icon,
  children,
}: {
  pathname: string;
  pathPrefix: string;
  title: string;
  icon: string;
  children: ReactNode;
}) {
  const onSection = pathname.startsWith(pathPrefix);
  const [open, setOpen] = useState(onSection);

  return (
    <div className="mt-1">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium uppercase text-gray-300 transition-colors hover:bg-white/5 hover:text-white ${
          onSection ? "bg-white/10 text-white" : ""
        }`}
      >
        <span className="flex items-center gap-2">
          <span aria-hidden>{icon}</span>
          {title}
        </span>
        <span className="text-xs opacity-60">{open ? "▾" : "▸"}</span>
      </button>
      {open ? (
        <div className="ml-2 mt-1 flex flex-col border-l border-white/10 pl-2">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function AdminSideNav() {
  const pathname = usePathname();
  const scheduleKey = pathname.startsWith("/schedule") ? pathname : "schedule-off";
  const subscriptionsKey = pathname.startsWith("/subscriptions")
    ? pathname
    : "subscriptions-off";

  return (
    <nav className="flex flex-col gap-1 pt-4 text-sm">
      {topLevel.map((item) => (
        <NavLink key={item.href} item={item} />
      ))}

      <CollapsibleNavSection
        key={scheduleKey}
        pathname={pathname}
        pathPrefix="/schedule"
        title="Расписание"
        icon="📅"
      >
        {scheduleChildren.map((c) => (
          <NavLink key={c.href} item={c} sub />
        ))}
      </CollapsibleNavSection>

      <CollapsibleNavSection
        key={subscriptionsKey}
        pathname={pathname}
        pathPrefix="/subscriptions"
        title="Абонементы"
        icon="🎫"
      >
        {subscriptionsChildren.map((c) => (
          <NavLink key={c.href} item={c} sub />
        ))}
      </CollapsibleNavSection>

      <div className="mt-2 flex flex-col gap-1 border-t border-white/10 pt-2">
        {bottom.map((item) => (
          <NavLink key={item.href} item={item} />
        ))}
      </div>
    </nav>
  );
}
