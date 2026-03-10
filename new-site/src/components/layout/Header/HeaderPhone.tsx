import Link from "next/link";

const PHONE = "+7 495 120-36-39";

export function HeaderPhone() {
  return (
    <div className="header__phone hidden xl:flex justify-center items-center">
      <Link
        href={`tel:${PHONE.replace(/\s/g, "")}`}
        className="header__phone-link text-white text-base xl:text-2xl font-medium uppercase hover:text-blue-300 transition-colors"
      >
        +7 <span className="text-[#003F93]">495</span> 120-36-39
      </Link>
    </div>
  );
}
