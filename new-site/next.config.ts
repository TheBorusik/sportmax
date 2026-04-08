import type { NextConfig } from "next";

/** Префикс URL (например `/app` за reverse proxy). Локально не задавать — сайт с корня. */
function resolveBasePath(): string {
  const raw = process.env.NEXT_BASE_PATH?.trim();
  if (!raw || raw === "/") return "";
  return raw.startsWith("/") ? raw : `/${raw}`;
}

const basePath = resolveBasePath();

const nextConfig: NextConfig = {
  ...(basePath ? { basePath } : {}),
  output: "standalone",
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "picsum.photos", pathname: "/**" }],
  },
};

export default nextConfig;
