"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { ClientRecord } from "@/lib/admin-client-types";
import { useAdminApi } from "@/lib/admin-api-provider";

type SortOption = "new" | "alphabet" | "idDesc" | "idAsc" | "lastVisit" | "registrationDate";

function parseRuDate(dateStr: string): Date {
  const parts = dateStr.split(".").map(Number);
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    return new Date(parts[2], parts[1] - 1, parts[0]);
  }
  return new Date(0);
}

function sortClients(records: ClientRecord[], sortOption: SortOption): ClientRecord[] {
  const copy = [...records];
  if (sortOption === "alphabet") return copy.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  if (sortOption === "idDesc") return copy.sort((a, b) => b.id - a.id);
  if (sortOption === "idAsc") return copy.sort((a, b) => a.id - b.id);
  if (sortOption === "lastVisit") {
    return copy.sort((a, b) => {
      const da = a.lastVisit && a.lastVisit !== "—" ? parseRuDate(a.lastVisit) : new Date(0);
      const db = b.lastVisit && b.lastVisit !== "—" ? parseRuDate(b.lastVisit) : new Date(0);
      return db.getTime() - da.getTime();
    });
  }
  if (sortOption === "registrationDate") {
    return copy.sort((a, b) => {
      const da =
        a.registrationDate && a.registrationDate !== "—" ? parseRuDate(a.registrationDate) : new Date(0);
      const db =
        b.registrationDate && b.registrationDate !== "—" ? parseRuDate(b.registrationDate) : new Date(0);
      return db.getTime() - da.getTime();
    });
  }
  return copy.sort((a, b) => b.id - a.id);
}

export function ClientsPageClient() {
  const router = useRouter();
  const adminApi = useAdminApi();
  const [rawClients, setRawClients] = useState<ClientRecord[]>([]);
  const [membershipsRows, setMembershipsRows] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("new");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const filterRef = useRef<HTMLDivElement>(null);

  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [form, setForm] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    phone: "",
    email: "",
    birthDate: "",
    gender: "" as string,
  });

  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [list, cm] = await Promise.all([
        adminApi.getClientsList(),
        adminApi.getClientMemberships().catch(() => ({ success: true, clientMemberships: [] as unknown[] })),
      ]);
      setRawClients(list);
      setMembershipsRows(
        cm && typeof cm === "object" && "clientMemberships" in cm
          ? (cm as { clientMemberships: unknown[] }).clientMemberships
          : []
      );
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, [adminApi]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const membershipMap = useMemo(() => {
    const map = new Map<
      number,
      { name: string; status: string; daysLeft: number | null }
    >();
    for (const row of membershipsRows) {
      const r = row as Record<string, unknown>;
      const cid = Number(r.client_id);
      if (!cid) continue;
      const m = r.membership as Record<string, unknown> | undefined;
      const name = (m?.name as string) || "—";
      const status = "Активен";
      const exp = r.expiration_date ? new Date(String(r.expiration_date)).getTime() : 0;
      const daysLeft =
        exp > 0 ? Math.max(0, Math.ceil((exp - Date.now()) / (86400 * 1000))) : null;
      map.set(cid, { name, status, daysLeft });
    }
    return map;
  }, [membershipsRows]);

  const clients = useMemo(() => sortClients(rawClients, sortOption), [rawClients, sortOption]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.replace(/\D/g, "").includes(q.replace(/\D/g, "")) ||
        String(c.id).includes(q)
    );
  }, [clients, searchQuery]);

  const allSelected = filtered.length > 0 && filtered.every((c) => selectedIds.includes(c.id));
  const someSelected = filtered.some((c) => selectedIds.includes(c.id)) && !allSelected;

  function toggleSelectAll() {
    if (allSelected) setSelectedIds([]);
    else setSelectedIds(filtered.map((c) => c.id));
  }

  function toggleOne(id: number) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!form.firstName.trim() || !form.phone.trim()) {
      setCreateError("Заполните имя и телефон");
      return;
    }
    setCreating(true);
    setCreateError("");
    try {
      const response = await adminApi.createClient({
        firstName: form.firstName.trim(),
        middleName: form.middleName.trim() || undefined,
        lastName: form.lastName.trim() || undefined,
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        birthDate: form.birthDate || undefined,
        gender: form.gender || undefined,
        role: "клиент",
      });
      if (response.success) {
        setShowModal(false);
        setForm({
          firstName: "",
          middleName: "",
          lastName: "",
          phone: "",
          email: "",
          birthDate: "",
          gender: "",
        });
        await refresh();
        router.push(`/clients/${response.client.id}?from=clients`);
      }
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Ошибка создания");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="page__main w-full max-w-none space-y-6">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3">
              <span className="opacity-50" aria-hidden>
                🔍
              </span>
              <input
                type="search"
                placeholder="Поиск клиента"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-xl border border-white/10 px-3 py-2 text-sm text-gray-200 hover:bg-white/10"
                title="Добавить клиента"
                onClick={() => setShowModal(true)}
              >
                ＋
              </button>
              <Link
                href="/clients/import"
                className="rounded-xl border border-white/10 px-3 py-2 text-sm text-gray-200 hover:bg-white/10"
              >
                Импорт
              </Link>
              <div className="relative" ref={filterRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="rounded-xl border border-white/10 px-3 py-2 text-sm text-gray-200 hover:bg-white/10"
                >
                  Фильтр ▾
                </button>
                {dropdownOpen ? (
                  <div className="absolute right-0 z-20 mt-1 min-w-[200px] rounded-xl border border-white/10 bg-[#14151a] py-1 shadow-lg">
                    {(
                      [
                        ["new", "По новизне"],
                        ["alphabet", "По алфавиту"],
                        ["idDesc", "ID убыв."],
                        ["idAsc", "ID возр."],
                        ["lastVisit", "Посещение"],
                        ["registrationDate", "Регистрация"],
                      ] as const
                    ).map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        className={`block w-full px-3 py-2 text-left text-sm text-gray-200 hover:bg-white/10 ${
                          sortOption === k ? "font-medium text-[#7ab0ff]" : ""
                        }`}
                        onClick={() => {
                          setSortOption(k);
                          setDropdownOpen(false);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <div className="grid min-w-[900px] grid-cols-[40px_1.5fr_1fr_1fr_1fr_100px_1fr_1.2fr] gap-2 border-b border-white/10 bg-white/5 px-3 py-2 text-xs font-medium uppercase text-gray-400">
            <label className="flex items-center justify-center">
              <input
                type="checkbox"
                checked={allSelected}
                ref={(el) => {
                  if (el) el.indeterminate = someSelected;
                }}
                onChange={toggleSelectAll}
              />
            </label>
            <span>Клиент</span>
            <span>Телефон</span>
            <span>Абонемент</span>
            <span>Статус</span>
            <span>Дней</span>
            <span>Менеджер</span>
            <span>Посещение</span>
          </div>
          {loading ? (
            <div className="p-8 text-center text-sm opacity-70">Загрузка клиентов…</div>
          ) : loadError ? (
            <div className="space-y-2 p-8 text-center">
              <p className="text-red-600 dark:text-red-400">{loadError}</p>
              <button type="button" className="text-sm underline" onClick={() => void refresh()}>
                Повторить
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center opacity-70">Клиенты не найдены</div>
          ) : (
            filtered.map((c) => {
              const mem = membershipMap.get(c.id);
              return (
                <div
                  key={c.id}
                  className="grid min-w-[900px] grid-cols-[40px_1.5fr_1fr_1fr_1fr_100px_1fr_1.2fr] gap-2 border-b border-white/5 px-3 py-2 text-sm hover:bg-white/5"
                >
                  <label className="flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(c.id)}
                      onChange={() => toggleOne(c.id)}
                    />
                  </label>
                  <Link href={`/clients/${c.id}?from=clients`} className="font-medium hover:underline">
                    <span className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#003F93]/20 text-xs font-bold">
                      {c.initials}
                    </span>
                    {c.name}
                  </Link>
                  <span className="opacity-80">{c.phone}</span>
                  <span>{mem?.name ?? c.membership}</span>
                  <span>
                    <span
                      className={`rounded px-2 py-0.5 text-xs ${
                        c.status.tone === "success"
                          ? "bg-green-500/15 text-green-800 dark:text-green-300"
                          : "bg-white/10 text-gray-200"
                      }`}
                    >
                      {c.status.label}
                    </span>
                  </span>
                  <span>{mem?.daysLeft ?? "—"}</span>
                  <span className="truncate opacity-80">{c.manager}</span>
                  <span className="opacity-80">{c.lastVisit}</span>
                </div>
              );
            })
          )}
        </div>

        <div className="text-sm opacity-70">
          Отмечено: <strong>{selectedIds.length}</strong> · Всего: <strong>{rawClients.length}</strong>
        </div>
      </div>

      {showModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal
          onClick={() => !creating && setShowModal(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#14151a] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Новый клиент</h2>
              <button type="button" className="text-2xl leading-none opacity-50" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              {createError ? <p className="text-sm text-red-600">{createError}</p> : null}
              {(["firstName", "middleName", "lastName", "phone", "email", "birthDate"] as const).map((field) => (
                <div key={field}>
                  <label className="mb-1 block text-xs font-medium opacity-80">
                    {field === "firstName"
                      ? "Имя *"
                      : field === "phone"
                        ? "Телефон *"
                        : field === "middleName"
                          ? "Отчество"
                          : field === "lastName"
                            ? "Фамилия"
                            : field === "email"
                              ? "Email"
                              : "Дата рождения"}
                  </label>
                  <input
                    className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-gray-100"
                    value={form[field]}
                    onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                    disabled={creating}
                    type={field === "birthDate" ? "date" : field === "email" ? "email" : "text"}
                  />
                </div>
              ))}
              <div>
                <label className="mb-1 block text-xs opacity-80">Пол</label>
                <select
                  className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-gray-100"
                  value={form.gender}
                  onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                  disabled={creating}
                >
                  <option value="">Не указан</option>
                  <option value="Мужской">Мужской</option>
                  <option value="Женский">Женский</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  className="flex-1 rounded-xl border border-white/15 py-2 text-sm text-gray-200 hover:bg-white/10"
                  onClick={() => setShowModal(false)}
                  disabled={creating}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#003F93] py-2 text-sm font-medium text-white disabled:opacity-50"
                  disabled={creating}
                >
                  {creating ? "Создание…" : "Создать"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
