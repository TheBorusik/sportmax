"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ShoppingBag, Sun, TowelRack, Lock, Droplets, Apple } from "lucide-react";

const shopItems = [
  {
    id: "towel",
    name: "Полотенце",
    price: 150,
    desc: "Махровое полотенце для зала и душа",
    icon: TowelRack,
    category: "Расходники",
  },
  {
    id: "sauna",
    name: "Проход в солярий",
    price: 200,
    desc: "1 сеанс до 10 минут",
    icon: Sun,
    category: "Услуги",
  },
  {
    id: "sauna-5",
    name: "Солярий 5 сеансов",
    price: 850,
    desc: "5 посещений солярия",
    icon: Sun,
    category: "Услуги",
  },
  {
    id: "lock",
    name: "Замок для шкафчика",
    price: 250,
    desc: "Кодовый замок",
    icon: Lock,
    category: "Аксессуары",
  },
  {
    id: "water",
    name: "Вода 0.5 л",
    price: 80,
    desc: "Питьевая вода",
    icon: Droplets,
    category: "Питание",
  },
  {
    id: "protein",
    name: "Протеиновый батончик",
    price: 120,
    desc: "После тренировки",
    icon: Apple,
    category: "Питание",
  },
  {
    id: "shake",
    name: "Протеиновый коктейль",
    price: 250,
    desc: "На выбор: шоколад, ваниль, клубника",
    icon: Droplets,
    category: "Питание",
  },
  {
    id: "towel-set",
    name: "Набор полотенец",
    price: 399,
    desc: "2 полотенца (большое + малое)",
    icon: TowelRack,
    category: "Расходники",
  },
];

export default function ShopPage() {
  const [cart, setCart] = useState<Record<string, number>>({});

  const addToCart = (id: string) => {
    setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  };

  const removeFromCart = (id: string) => {
    setCart((c) => {
      const next = { ...c };
      if (next[id] <= 1) delete next[id];
      else next[id]--;
      return next;
    });
  };

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = Object.entries(cart).reduce(
    (sum, [id, qty]) => sum + (shopItems.find((i) => i.id === id)?.price ?? 0) * qty,
    0
  );

  return (
    <div className="p-4 pb-24 lg:p-8">
      <Link
        href="/cabinet/dashboard"
        className="mb-4 inline-flex items-center gap-2 text-gray-400 transition hover:text-white"
      >
        <ChevronLeft className="size-5" />
        Назад
      </Link>

      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-[#003F93]/20">
            <ShoppingBag className="size-6 text-[#003F93]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">Магазин</h1>
            <p className="text-sm text-gray-400">Товары и услуги клуба</p>
          </div>
        </div>
        {cartCount > 0 && (
          <div className="rounded-lg bg-[#003F93]/20 px-4 py-2">
            <span className="font-medium text-white">{cartCount} в корзине</span>
            <span className="ml-2 text-[#003F93]">• {total} ₽</span>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shopItems.map((item) => {
          const Icon = item.icon;
          const qty = cart[item.id] ?? 0;
          return (
            <div
              key={item.id}
              className="flex flex-col rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-white/20"
            >
              <div className="flex size-12 items-center justify-center rounded-lg bg-[#003F93]/20">
                <Icon className="size-6 text-[#003F93]" />
              </div>
              <p className="mt-2 text-xs text-gray-500">{item.category}</p>
              <h3 className="mt-0.5 font-semibold text-white">{item.name}</h3>
              <p className="mt-1 text-sm text-gray-400">{item.desc}</p>
              <p className="mt-2 text-xl font-bold text-[#003F93]">{item.price} ₽</p>
              {qty === 0 ? (
                <button
                  type="button"
                  onClick={() => addToCart(item.id)}
                  className="mt-4 w-full rounded-lg bg-[#003F93] py-2 text-sm font-medium text-white transition hover:bg-[#055ED5]"
                >
                  В корзину
                </button>
              ) : (
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/20 text-white transition hover:bg-white/10"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center font-medium text-white">{qty}</span>
                  <button
                    type="button"
                    onClick={() => addToCart(item.id)}
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/20 text-white transition hover:bg-white/10"
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {cartCount > 0 && (
        <div className="fixed bottom-20 left-0 right-0 z-20 border-t border-white/10 bg-[#1B1C24] p-4 lg:bottom-0 lg:pl-72">
          <div className="mx-auto flex max-w-4xl items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Товаров в корзине: {cartCount}</p>
              <p className="text-xl font-bold text-white">{total} ₽</p>
            </div>
            <button
              type="button"
              className="rounded-lg bg-[#003F93] px-6 py-3 font-medium text-white transition hover:bg-[#055ED5]"
            >
              Оформить заказ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
