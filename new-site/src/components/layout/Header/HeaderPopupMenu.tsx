"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { HeaderSocial } from "./HeaderSocial";

const navLinks = [
  { href: "/", label: "Главная" },
  { href: "/about", label: "О нас" },
  { href: "/schedule", label: "Расписание" },
  { href: "/prices", label: "Цены" },
  { href: "/contacts", label: "Контакты" },
];

interface HeaderPopupMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HeaderPopupMenu({ isOpen, onClose }: HeaderPopupMenuProps) {
  return (
    <div
      className={`header-popup header-popup__wrapper fixed top-0 left-0 w-full min-h-screen bg-[#003F93] z-50 px-6 lg:px-20 py-8 text-white transition-transform duration-300 ease-in-out -translate-y-full ${isOpen ? "translate-y-0" : ""}`}
    >
      <button
        type="button"
        onClick={onClose}
        className="header-popup__close absolute right-5 top-5 p-2 text-white hover:rotate-90 transition-transform duration-300"
        aria-label="Закрыть меню"
      >
        <X size={36} />
      </button>

      <div className="header-popup__top flex flex-col lg:flex-row gap-8 pt-16">
        <nav className="flex-1">
          <ul className="flex flex-col lg:flex-row flex-wrap justify-center gap-6 lg:gap-8 text-lg lg:text-xl">
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onClose}
                  className="uppercase hover:text-blue-200 transition-colors"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="header-popup__bottom hidden lg:flex justify-between items-center py-8 mt-auto">
        <a
          href="mailto:info@sportmax.com.ru"
          className="header-popup__email text-lg hover:underline"
        >
          info@sportmax.com.ru
        </a>
        <HeaderSocial variant="desktop" />
        <a href="#" className="header-popup__map text-lg hover:underline">
          г. Красногорск Авангардная д. 3
        </a>
      </div>
    </div>
  );
}
