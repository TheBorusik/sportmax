import type { NextConfig } from "next";

/** Префикс URL (например `/admin` за reverse proxy). Локально не задавать — с корня. */
function resolveBasePath(): string {
  const raw = process.env.NEXT_BASE_PATH?.trim();
  if (!raw || raw === "/") return "";
  return raw.startsWith("/") ? raw : `/${raw}`;
}

const basePath = resolveBasePath();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(basePath ? { basePath } : {}),
  output: "standalone",
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
