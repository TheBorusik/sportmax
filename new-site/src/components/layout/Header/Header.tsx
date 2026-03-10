"use client";

import { useState, useEffect } from "react";
import { HeaderLogo } from "./HeaderLogo";
import { HeaderOnline } from "./HeaderOnline";
import { HeaderPhone } from "./HeaderPhone";
import { HeaderLk } from "./HeaderLk";
import { HeaderNav } from "./HeaderNav";
import { MobileHeader } from "./MobileHeader";

const SCROLL_THRESHOLD = 50;

export function Header() {
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setHasScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`header fixed top-0 z-40 w-full transition-colors duration-300 ${
        hasScrolled ? "bg-[#1B1C24]" : "bg-transparent"
      }`}
    >
      <section
        className="header__inner grid grid-cols-2 lg:grid-cols-5 xl:grid-cols-6 gap-2 xl:gap-4 w-full h-20 md:h-24 relative items-center px-4 md:px-6 lg:px-8"
      >
        <HeaderLogo />
        <HeaderOnline />
        <div></div>
        <HeaderPhone />
        <HeaderLk />
        <HeaderNav />
      </section>
      <MobileHeader />
    </header>
  );
}
