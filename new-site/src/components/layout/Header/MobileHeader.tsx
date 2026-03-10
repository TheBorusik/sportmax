import { HeaderSocial } from "./HeaderSocial";

export function MobileHeader() {
  return (
    <section className="mobile-header__wrapper absolute lg:hidden flex flex-col items-center w-full top-full left-0 pt-4">
      <div className="mobile-header__social w-full max-w-xs">
        <HeaderSocial variant="mobile" />
      </div>
    </section>
  );
}
