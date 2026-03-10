import Link from "next/link";
import Image from "next/image";

export function HeaderLogo() {
  return (
    <div className="header__logo">
      <Link href="/" className="header__logo-link">
        <Image
          src="/logo.svg"
          alt="Sportmax"
          width={165}
          height={36}
          unoptimized
          className="header__logo-img h-9 w-auto"
        />
      </Link>
    </div>
  );
}
