import { HeaderSocial } from "./HeaderSocial";

export function MobileHeader() {
  return (
    <section className="mobile-header__wrapper hidden">
      <div className="mobile-header__social w-full max-w-xs">
        <HeaderSocial variant="mobile" />
      </div>
    </section>
  );
}
