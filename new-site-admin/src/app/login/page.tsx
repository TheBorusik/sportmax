"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ADMIN_SESSION_COOKIE } from "@/lib/admin-constants";
import { useAdminApi } from "@/lib/admin-api-provider";

export default function LoginPage() {
  const adminApi = useAdminApi();
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hasCookie = document.cookie.includes(`${ADMIN_SESSION_COOKIE}=`);
    const hasUser = !!localStorage.getItem("currentUser");
    if (hasCookie || hasUser) {
      router.replace("/");
    }
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.login({ phone, password });
      if (!data.success || !data.user) {
        throw new Error("Неверный телефон или пароль");
      }
      localStorage.setItem("currentUser", JSON.stringify(data.user));
      const maxAge = 60 * 60 * 24 * 7;
      document.cookie = `${ADMIN_SESSION_COOKIE}=1; path=/; max-age=${maxAge}; SameSite=Lax`;
      router.replace("/");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Ошибка входа";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#1B1C24] px-4 py-12 text-gray-100">
      <div className="page__main w-full max-w-md">
        <div className="page__section rounded-2xl border border-white/10 bg-[#14151a]/95 p-8 shadow-lg backdrop-blur-sm">
          <header className="page__section mb-6 text-center">
            <div className="mb-4 flex items-center justify-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#003F93] text-xl font-bold text-white">
                S
              </span>
              <span className="page__title text-2xl">SportMAX</span>
            </div>
            <h1 className="page__title">Вход в админку</h1>
            <p className="page__desc mt-2">Мок-режим: любой телефон из 11 цифр и непустой пароль</p>
          </header>

          <form onSubmit={handleSubmit} className="page__section">
            <div className="page__section gap-2">
              <label htmlFor="phone" className="text-sm font-medium opacity-90">
                Телефон
              </label>
              <div className="cabinet-input">
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="79998010277"
                  pattern="[0-9]{11}"
                  required
                  disabled={loading}
                  value={phone}
                  onChange={(ev) => setPhone(ev.target.value)}
                />
              </div>
            </div>
            <div className="page__section gap-2">
              <label htmlFor="password" className="text-sm font-medium opacity-90">
                Пароль
              </label>
              <div className="cabinet-input">
                <input
                  id="password"
                  type="password"
                  required
                  disabled={loading}
                  value={password}
                  onChange={(ev) => setPassword(ev.target.value)}
                  autoComplete="current-password"
                />
              </div>
            </div>
            {error ? (
              <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-xl bg-[#003F93] px-4 py-3 font-medium text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Вход…" : "Войти"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
