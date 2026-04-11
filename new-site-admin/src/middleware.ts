import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/admin-constants";
import { getAdminBasePath, pathWithAdminBase, pathWithoutAdminBase } from "@/lib/admin-base-path";

function redirectTo(request: NextRequest, relativePath: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathWithAdminBase(relativePath, getAdminBasePath());
  return NextResponse.redirect(url);
}

export function middleware(request: NextRequest) {
  const session = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const { pathname } = request.nextUrl;
  const base = getAdminBasePath();
  const path = pathWithoutAdminBase(pathname, base);

  const isLogin = path === "/login" || path.startsWith("/login/");

  if (path === "/subscriptions" || path === "/subscriptions/") {
    return redirectTo(request, "/subscriptions/types");
  }

  if (isLogin && session) {
    return redirectTo(request, "/");
  }
  if (!isLogin && !session) {
    return redirectTo(request, "/login");
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
