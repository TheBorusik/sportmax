"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { cabinetUserFromProfile } from "@/lib/cabinetUi";
import { useApi } from "@/lib/ws-api";

export default function QrPage() {
  const api = useApi();
  const [payload, setPayload] = useState<string | null>(null);
  const [label, setLabel] = useState<string>("");

  useEffect(() => {
    if (!api) return;
    let alive = true;
    api
      .userProfileGet()
      .then((r) => {
        if (!alive) return;
        const p = r.Profile;
        if (!p) return;
        const user = cabinetUserFromProfile(p, r.User, p as unknown);
        const line = [user.name, user.phone].filter(Boolean).join(" • ");
        setLabel(line || `User #${p.UserId}`);
        setPayload(
          JSON.stringify({
            v: 1,
            userId: p.UserId,
            profileId: p.UserId,
          }),
        );
      })
      .catch(() => {
        if (!alive) return;
      });
    return () => {
      alive = false;
    };
  }, [api]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-4 pb-20 lg:p-8">
      <h1 className="mb-2 text-2xl font-bold text-white sm:text-3xl">QR-код для входа</h1>
      <p className="mb-8 text-center text-gray-400">
        Покажите этот код на reception для быстрого входа в клуб
      </p>

      <div className="rounded-2xl border-4 border-white bg-white p-6 shadow-xl">
        {payload ? (
          <QRCodeSVG value={payload} size={192} level="M" />
        ) : (
          <div className="flex h-48 w-48 items-center justify-center bg-gray-100 text-sm text-gray-600">
            {api ? "Загрузка…" : "Нет соединения"}
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-gray-500">{label}</p>
    </div>
  );
}
