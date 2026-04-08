/**
 * Рантайм-настройки из public/sportmax.config.json (без rebuild).
 * В Docker можно смонтировать свой файл на этот путь.
 */

export type SportmaxRuntimeConfig = {
  /** Структурированные логи WebSocket в консоли браузера */
  wsConsoleLogs?: boolean;
};

const CONFIG_PATH = "/sportmax.config.json";

let cached: SportmaxRuntimeConfig | null = null;

function fallbackWsConsoleLogs(): boolean {
  return (
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_WS_CONSOLE_DEBUG === "1"
  );
}

function normalize(raw: unknown): SportmaxRuntimeConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const o = raw as Record<string, unknown>;
  return {
    wsConsoleLogs: typeof o.wsConsoleLogs === "boolean" ? o.wsConsoleLogs : undefined,
  };
}

/** Учитывает sportmax.config.json, если он уже загружен; иначе — dev / NEXT_PUBLIC. */
export function isWsConsoleDebugEnabled(): boolean {
  if (cached && typeof cached.wsConsoleLogs === "boolean") {
    return cached.wsConsoleLogs;
  }
  return fallbackWsConsoleLogs();
}

export function getSportmaxRuntimeConfig(): SportmaxRuntimeConfig | null {
  return cached;
}

/**
 * Вызвать один раз при старте приложения (например из Providers).
 * При ошибке сети/404 — пустой объект, остаётся fallback.
 */
export async function loadSportmaxRuntimeConfig(): Promise<SportmaxRuntimeConfig> {
  if (typeof window === "undefined") {
    return {};
  }

  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const url = `${base}${CONFIG_PATH}`;

  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      cached = {};
      return cached;
    }
    cached = normalize(await res.json());
    return cached;
  } catch {
    cached = {};
    return cached;
  }
}
