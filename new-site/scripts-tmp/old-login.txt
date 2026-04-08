"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PhoneInput from "react-phone-number-input";
import ru from "react-phone-number-input/locale/ru.json";
import "react-phone-number-input/style.css";
import { useAuthStore } from "@/stores/authStore";

/**
 * Карточка входа в личный кабинет
 */
export function CabinetLoginCard() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const [phone, setPhone] = useState<string | undefined>();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone) {
      login(phone);
      router.push("/cabinet/dashboard");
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
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-base text-black"
              >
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

            <button
              type="submit"
              className="h-10 w-full rounded-lg bg-[#003F93] font-bold uppercase text-white transition-colors hover:bg-[#055ED5] sm:h-[60px] sm:text-xl"
            >
              Войти в кабинет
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
