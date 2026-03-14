"use client";

import { useAuthStore } from "@/stores/authStore";

export default function QrPage() {
  const { user } = useAuthStore();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-4 pb-20 lg:p-8">
      <h1 className="mb-2 text-2xl font-bold text-white sm:text-3xl">
        QR-код для входа
      </h1>
      <p className="mb-8 text-center text-gray-400">
        Покажите этот код на reception для быстрого входа в клуб
      </p>

      <div className="rounded-2xl border-4 border-white bg-white p-6 shadow-xl">
        {/* Placeholder QR - in production use a library like qrcode.react */}
        <div className="flex h-48 w-48 items-center justify-center bg-gray-100 text-4xl">
          📱
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-gray-500">
        {user?.name} • {user?.phone}
      </p>
    </div>
  );
}
