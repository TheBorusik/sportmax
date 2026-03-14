"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { HeaderPopupMenu } from "./HeaderPopupMenu";

export function HeaderNav() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="header__nav col-start-2 row-start-1 flex items-center justify-end self-center lg:col-start-auto lg:row-start-auto lg:self-auto">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="header__nav-btn flex items-center justify-center gap-2 text-white font-bold text-2xl uppercase hover:text-[#055ED5] transition-colors"
          aria-label="Открыть меню"
        >
          <Menu size={28} strokeWidth={2} />
          <span className="ml-1">Меню</span>
        </button>
      </div>

      <HeaderPopupMenu isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
