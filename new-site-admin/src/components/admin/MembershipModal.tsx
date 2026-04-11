"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAdminApi } from "@/lib/admin-api-provider";

type Row = Record<string, unknown>;

export function MembershipModal({
  open,
  membership,
  onClose,
  onSaved,
}: {
  open: boolean;
  membership: Row | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const adminApi = useAdminApi();
  const [types, setTypes] = useState<Row[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [membershipTypeId, setMembershipTypeId] = useState<number | "">("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;
    void (async () => {
      const r = await adminApi.getMembershipTypes();
      setTypes((r.membershipTypes as Row[]) ?? []);
    })();
  }, [open, adminApi]);

  useEffect(() => {
    if (!open) return;
    if (membership) {
      setName(String(membership.name ?? ""));
      setPrice(String(membership.price ?? ""));
      setMembershipTypeId(Number(membership.membership_type_id) || "");
    } else {
      setName("");
      setPrice("");
      setMembershipTypeId("");
    }
    setErr("");
  }, [open, membership]);

  if (!open) return null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr("");
    try {
      const body: Record<string, unknown> = {
        name: name.trim(),
        price: Number(price) || 0,
        membership_type_id: membershipTypeId === "" ? 1 : Number(membershipTypeId),
        is_active: true,
      };
      if (membership?.id) {
        await adminApi.updateMembership(Number(membership.id), body);
      } else {
        await adminApi.createMembership(body);
      }
      onSaved();
      onClose();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Ошибка");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#14151a] p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold">{membership ? "Редактирование" : "Новый абонемент"}</h2>
        <form onSubmit={submit} className="mt-4 space-y-3">
          {err ? <p className="text-sm text-red-600">{err}</p> : null}
          <div>
            <label className="text-xs opacity-80">Название</label>
            <input className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-gray-100" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="text-xs opacity-80">Цена</label>
            <input type="number" className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-gray-100" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>
          <div>
            <label className="text-xs opacity-80">Тип</label>
            <select
              className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-gray-100"
              value={membershipTypeId === "" ? "" : String(membershipTypeId)}
              onChange={(e) => setMembershipTypeId(e.target.value ? Number(e.target.value) : "")}
            >
              {types.map((t) => (
                <option key={String(t.id)} value={String(t.id)}>
                  {String(t.name)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" className="flex-1 rounded-xl border border-white/15 py-2 text-sm text-gray-200 hover:bg-white/10" onClick={onClose} disabled={saving}>
              Отмена
            </button>
            <button type="submit" className="flex-1 rounded-xl bg-[#003F93] py-2 text-sm text-white disabled:opacity-50" disabled={saving}>
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
