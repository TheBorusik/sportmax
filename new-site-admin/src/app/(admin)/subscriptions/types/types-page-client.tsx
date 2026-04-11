"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MembershipModal } from "@/components/admin/MembershipModal";
import { useAdminApi } from "@/lib/admin-api-provider";

type Row = Record<string, unknown>;

export function TypesPageClient() {
  const adminApi = useAdminApi();
  const [list, setList] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminApi.getMemberships();
      setList((r.memberships as Row[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, [adminApi]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return list;
    return list.filter((m) => String(m.name ?? "").toLowerCase().includes(s));
  }, [list, q]);

  async function remove(id: number) {
    if (!confirm("Удалить абонемент?")) return;
    await adminApi.deleteMembership(id);
    void load();
  }

  function formatPrice(n: unknown) {
    const v = Number(n);
    return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(
      Number.isFinite(v) ? v : 0
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="page__title">Типы абонементов</h1>
      <div className="page__main flex w-full max-w-none flex-wrap items-center gap-4">
        <input
          type="search"
          placeholder="Поиск по названию"
          className="min-w-[200px] flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-gray-100"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button
          type="button"
          className="rounded-xl bg-[#003F93] px-4 py-2 text-sm text-white"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          + Добавить
        </button>
      </div>

      {loading ? (
        <p className="opacity-70">Загрузка…</p>
      ) : (
        <div className="page__main grid w-full max-w-none gap-4 sm:grid-cols-2">
          {filtered.map((m) => (
            <div key={String(m.id)} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex justify-between gap-2">
                <h3 className="font-semibold">{String(m.name)}</h3>
                <div className="flex gap-1">
                  <button type="button" className="text-sm" onClick={() => { setEditing(m); setModalOpen(true); }}>
                    ✏️
                  </button>
                  <button type="button" className="text-sm" onClick={() => void remove(Number(m.id))}>
                    🗑️
                  </button>
                </div>
              </div>
              <p className="mt-2 text-xl font-bold text-[#003F93]">{formatPrice(m.price)}</p>
              <p className="mt-2 text-xs opacity-70">
                Тип: {String((m.membership_type as Row)?.name ?? m.membership_type_id ?? "—")}
              </p>
            </div>
          ))}
        </div>
      )}

      <MembershipModal
        open={modalOpen}
        membership={editing}
        onClose={() => setModalOpen(false)}
        onSaved={() => void load()}
      />
    </div>
  );
}
