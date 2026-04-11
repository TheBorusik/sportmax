"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdminApi } from "@/lib/admin-api-provider";

type Row = Record<string, unknown>;

export function ClientsSubsPageClient() {
  const adminApi = useAdminApi();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [freezeId, setFreezeId] = useState<number | null>(null);
  const [freezeDays, setFreezeDays] = useState("0");
  const [freezeReason, setFreezeReason] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminApi.getClientMemberships();
      setRows((r.clientMemberships as Row[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, [adminApi]);

  useEffect(() => {
    void load();
  }, [load]);

  async function doFreeze() {
    if (freezeId == null) return;
    await adminApi.freezeClientMembership(freezeId, {
      freeze_days: Number(freezeDays) || 0,
      freeze_reason: freezeReason || undefined,
    });
    setFreezeId(null);
    void load();
  }

  async function doUnfreeze(id: number) {
    await adminApi.unfreezeClientMembership(id);
    void load();
  }

  return (
    <div className="space-y-6">
      <h1 className="page__title">Абонементы клиентов</h1>
      {loading ? (
        <p className="opacity-70">Загрузка…</p>
      ) : (
        <div className="page__main w-full max-w-none space-y-3">
          {rows.map((r) => {
            const id = Number(r.id);
            const client = r.client as Row | undefined;
            return (
              <div key={id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
                <div>
                  <div className="font-medium">{String(client?.name ?? r.client_id)}</div>
                  <div className="text-xs opacity-70">{String(client?.phone ?? "")}</div>
                  <div className="mt-1 text-xs">Статус: {String(r.status)}</div>
                </div>
                <div className="flex gap-2">
                  <button type="button" className="rounded-lg border px-3 py-1 text-xs" onClick={() => setFreezeId(id)}>
                    Заморозить
                  </button>
                  <button type="button" className="rounded-lg border px-3 py-1 text-xs" onClick={() => void doUnfreeze(id)}>
                    Разморозить
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {freezeId != null ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#14151a] p-6">
            <h3 className="font-semibold">Заморозка #{freezeId}</h3>
            <div className="mt-3 space-y-2">
              <input
                type="number"
                className="w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="Дней"
                value={freezeDays}
                onChange={(e) => setFreezeDays(e.target.value)}
              />
              <input
                className="w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="Причина"
                value={freezeReason}
                onChange={(e) => setFreezeReason(e.target.value)}
              />
            </div>
            <div className="mt-4 flex gap-2">
              <button type="button" className="flex-1 rounded-xl border py-2 text-sm" onClick={() => setFreezeId(null)}>
                Отмена
              </button>
              <button type="button" className="flex-1 rounded-xl bg-[#003F93] py-2 text-sm text-white" onClick={() => void doFreeze()}>
                OK
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
