/**
 * URL к файлу из `public/` с учётом `basePath` (`NEXT_BASE_PATH` / `NEXT_PUBLIC_BASE_PATH`).
 * `next/image` с `unoptimized` не добавляет basePath к `src` (в отличие от `next/link`).
 */
export function publicAssetPath(path: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return base ? `${base}${normalized}` : normalized;
}
