"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PhoneInput from "react-phone-number-input";
import ru from "react-phone-number-input/locale/ru.json";
import "react-phone-number-input/style.css";
import { useAuth } from "@/lib/ws-api";

/**
 * Карточка входа в личный кабинет
 */
export function CabinetLoginCard() {
  const router = useRouter();
  const api = useAuth();
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (mode === "phone") {
        throw new Error("Вход по телефону пока недоступен. Используйте почту и пароль.");
      }

      if (!api) {
        throw new Error("Нет подключения к серверу. Попробуйте чуть позже.");
      }
      if (!email || !password) return;

      await api.login(email, password);
      router.push("/cabinet/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Ошибка соединения при авторизации.";
      setError(String(msg));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-full overflow-hidden rounded-[10px] bg-white shadow-[0px_4px_26.7px_0px_rgba(0,0,0,0.25)]">
      <div className="grid min-h-[700px] grid-cols-1 lg:grid-cols-[1.5fr_1fr]">
        {/* Левая колонка — тёмный блок (под изображение) */}
        <div className=" h-full p-10">
          <div className="img-login bg-[#1B1C24] rounded-[10px] h-full w-full">

          </div>
        </div>

        {/* Правая колонка — форма */}
        <div className="flex flex-col justify-center items-center px-20 py-20">
          <h1 className="text-3xl font-bold uppercase text-black sm:text-4xl">
            Личный кабинет
          </h1>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#F1F2F5] p-1">
              <button
                type="button"
                onClick={() => setMode("email")}
                className={[
                  "h-10 rounded-md text-sm font-semibold transition-colors",
                  mode === "email" ? "bg-white text-black shadow-sm" : "text-black/70 hover:text-black",
                ].join(" ")}
              >
                По почте
              </button>
              <button
                type="button"
                onClick={() => setMode("phone")}
                className={[
                  "h-10 rounded-md text-sm font-semibold transition-colors",
                  mode === "phone" ? "bg-white text-black shadow-sm" : "text-black/70 hover:text-black",
                ].join(" ")}
              >
                По телефону
              </button>
            </div>

            {mode === "email" ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-base text-black">Почта:</label>
                  <div className="cabinet-input">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="mail@example.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-base text-black">Пароль:</label>
                  <div className="cabinet-input">
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Введите пароль"
                      required
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="phone" className="mb-2 block text-base text-black">
                  Ваш телефон:
                </label>
                <PhoneInput
                  id="phone"
                  international
                  defaultCountry="RU"
                  value={phone}
                  onChange={setPhone}
                  labels={ru as Record<string, string>}
                  locales={["ru"]}
                  placeholder="+ 7 (999) 999-99-99"
                  className="phone-input-cabinet"
                />
              </div>
            )}

            {error ? (
              <div className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="h-10 w-full rounded-lg bg-[#003F93] font-bold uppercase text-white transition-colors hover:bg-[#055ED5] disabled:opacity-60 sm:h-[60px] sm:text-xl"
            >
              {isSubmitting ? "Входим..." : "Войти в кабинет"}
            </button>

            <div className="flex justify-end">
              <Link
                href="#forgot"
                className="text-lg text-black underline hover:text-[#003F93]"
              >
                Забыли <span className="font-bold">пароль?</span>
              </Link>
            </div>
          </form>

          <p className="mt-8 text-center text-lg text-black sm:text-right">
            Еще нет аккаунта?{" "}
            <Link
              href="#register"
              className="font-semibold underline hover:text-[#003F93]"
            >
              Регистрация
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
