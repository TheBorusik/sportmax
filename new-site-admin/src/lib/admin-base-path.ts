/**
 * Префикс приложения (совпадает с next.config basePath из NEXT_BASE_PATH при сборке).
 * В middleware и редиректах нельзя использовать `new URL("/login", origin)` — теряется basePath.
 */
export function getAdminBasePath(): string {
  const raw = process.env.NEXT_PUBLIC_BASE_PATH?.trim() ?? "";
  if (!raw || raw === "/") return "";
  const withSlash = raw.startsWith("/") ? raw : `/${raw}`;
  return withSlash.replace(/\/$/, "");
}

/** Путь без префикса basePath: `/admin/login` → `/login` */
export function pathWithoutAdminBase(pathname: string, base: string): string {
  if (!base) return pathname;
  if (pathname === base) return "/";
  if (pathname.startsWith(`${base}/`)) {
    const rest = pathname.slice(base.length);
    return rest.startsWith("/") ? rest : `/${rest}`;
  }
  return pathname;
}

/** Абсолютный pathname с учётом basePath: `/login` → `/admin/login` */
export function pathWithAdminBase(relativePath: string, base: string): string {
  const rel = relativePath.startsWith("/") ? relativePath : `/${relativePath}`;
  if (!base) return rel;
  if (rel === "/") return base;
  return `${base}${rel}`;
}
