"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { HeaderLogo } from "./HeaderLogo";
import { HeaderOnline } from "./HeaderOnline";
import { HeaderPhone } from "./HeaderPhone";
import { HeaderLk } from "./HeaderLk";
import { HeaderNav } from "./HeaderNav";
import { MobileHeader } from "./MobileHeader";

const SCROLL_THRESHOLD = 50;

export function Header() {
  const pathname = usePathname();
  const [hasScrolled, setHasScrolled] = useState(false);

  const isCabinetDashboard = pathname?.startsWith("/cabinet/dashboard");

  useEffect(() => {
    const onScroll = () => setHasScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (isCabinetDashboard) return null;

  return (
    <header
      className={`header fixed top-0 z-40 w-full transition-colors duration-300 ${
        hasScrolled ? "bg-[#1B1C24]" : "bg-transparent"
      }`}
    >
      <section
        className="header__inner grid h-20 min-h-[5rem] grid-cols-2 place-items-center gap-x-2 md:h-24 md:min-h-[6rem] lg:grid-cols-5 lg:gap-2 xl:grid-cols-6 xl:gap-4 w-full relative px-4 md:px-6 lg:px-8"
      >
        <HeaderLogo />
        <HeaderOnline />
        <div className="hidden lg:block"></div>
        <HeaderPhone />
        <HeaderLk />
        <HeaderNav />
      </section>
      <MobileHeader />
    </header>
  );
}
