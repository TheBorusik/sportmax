import Link from "next/link";
import Image from "next/image";
import { publicAssetPath } from "@/lib/public-asset-path";

export function HeaderLogo() {
  return (
    <div className="header__logo col-start-1 row-start-1 flex items-center self-center lg:col-start-auto lg:row-start-auto lg:self-auto">
      <Link href="/" className="header__logo-link">
        <Image
          src={publicAssetPath("/logo.svg")}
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
