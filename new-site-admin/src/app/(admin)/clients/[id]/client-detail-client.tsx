"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ClientComment, ClientRecord } from "@/lib/admin-client-types";
import { useAdminApi } from "@/lib/admin-api-provider";
import {
  getBraceletNumbersFromExtra,
  getCardNumbersFromExtra
} from "@/lib/client-extra-helpers";

/** Как `clientTabs` в `new-site-admin-old/app/pages/clients/[id].vue`. */
const CLIENT_TABS = [
  "Профиль",
  "Тренировки",
  "Звонки",
  "WhatsApp",
  "Telegram",
  "История покупок",
  "История проходов",
  "Документы",
  "Автомобиль"
] as const;

type ClientTab = (typeof CLIENT_TABS)[number];

const glass = "rounded-2xl border border-white/10 bg-white/5 p-6";

function displayField(value: string | undefined | null): string {
  const s = (value ?? "").trim();
  return s === "" || s === "—" ? "—" : s;
}

function membershipName(row: Record<string, unknown>): string {
  const mem = row.membership as Record<string, unknown> | undefined;
  return typeof mem?.name === "string" ? mem.name : "Не указан";
}

function formatIsoDate(value: unknown): string {
  if (typeof value !== "string" || !value) return "—";
  try {
    return new Date(value).toLocaleString("ru-RU");
  } catch {
    return value;
  }
}

function formatCommentDate(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("ru-RU");
  } catch {
    return iso;
  }
}

function asMembershipRows(raw: unknown[]): Record<string, unknown>[] {
  return raw.filter((x): x is Record<string, unknown> => x !== null && typeof x === "object");
}

export function ClientDetailClient() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = Number(params.id);
  const from = searchParams.get("from") || "clients";
  const backHref = from === "reception" ? "/reception" : "/clients";
  const backLabel = from === "reception" ? "← К ресепшену" : "← К списку клиентов";

  const adminApi = useAdminApi();
  const [client, setClient] = useState<ClientRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<ClientTab>("Профиль");
  const [comments, setComments] = useState<ClientComment[]>([]);
  const [calls, setCalls] = useState<unknown[]>([]);
  const [visits, setVisits] = useState<unknown[]>([]);
  const [memberships, setMemberships] = useState<unknown[]>([]);
  const [inClub, setInClub] = useState(false);
  const [managers, setManagers] = useState<Array<{ id: number; name: string }>>([]);
  const [commentText, setCommentText] = useState("");
  const [saving, setSaving] = useState(false);
  const [bindingCard, setBindingCard] = useState(false);
  const [bindingBracelet, setBindingBracelet] = useState(false);
  const [unbindingCard, setUnbindingCard] = useState<string | null>(null);
  const [unbindingBracelet, setUnbindingBracelet] = useState<string | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentText, setEditCommentText] = useState("");
  const [creatingComment, setCreatingComment] = useState(false);

  const loadClientAndRelated = useCallback(async () => {
    if (!Number.isFinite(id) || id < 1) {
      setError("Некорректный id");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const c = await adminApi.getClientById(id);
      setClient(c);
      if (!c) {
        setLoading(false);
        return;
      }
      const [cm, cl, v, m, club, mgrs] = await Promise.all([
        adminApi.getComments(id),
        adminApi.getClientCalls(id),
        adminApi.getClientVisits(id),
        adminApi.getClientMembershipsForClient(id),
        adminApi.getClientInClub(id).catch(() => ({ inClub: false })),
        adminApi.getManagers()
      ]);
      setComments(cm);
      setCalls((cl as { calls?: unknown[] }).calls ?? []);
      setVisits((v as { visits?: unknown[] }).visits ?? []);
      setMemberships((m as { memberships?: unknown[] }).memberships ?? []);
      setInClub(!!club.inClub);
      setManagers(mgrs);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, [adminApi, id]);

  useEffect(() => {
    void loadClientAndRelated();
  }, [loadClientAndRelated]);

  async function refreshClientOnly() {
    const c = await adminApi.getClientById(id);
    setClient(c);
  }

  async function refreshCommentsOnly() {
    setComments(await adminApi.getComments(id));
  }

  async function refreshMembershipsOnly() {
    const m = await adminApi.getClientMembershipsForClient(id);
    setMemberships((m as { memberships?: unknown[] }).memberships ?? []);
  }

  const cardNumbers = useMemo(
    () => getCardNumbersFromExtra(client?.extra as Record<string, unknown> | undefined),
    [client]
  );
  const braceletNumbers = useMemo(
    () => getBraceletNumbersFromExtra(client?.extra as Record<string, unknown> | undefined),
    [client]
  );

  const membershipRows = useMemo(() => asMembershipRows(memberships), [memberships]);

  const frozenMembership = useMemo(() => {
    return membershipRows.find((m) => m.frozen_at && !m.unfrozen_at);
  }, [membershipRows]);

  const activeMemberships = useMemo(() => {
    return membershipRows.filter((m) => {
      if (m.frozen_at && !m.unfrozen_at) return false;
      return m.status === "active";
    });
  }, [membershipRows]);

  async function toggleActive() {
    if (!client) return;
    setSaving(true);
    try {
      await adminApi.updateClientStatus(client.id, { isActive: !client.isActive });
      await refreshClientOnly();
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateComment(e: React.FormEvent) {
    e.preventDefault();
    if (!client || !commentText.trim()) return;
    setCreatingComment(true);
    try {
      await adminApi.createComment({
        clientId: client.id,
        managerId: managers[0]?.id ?? null,
        text: commentText.trim()
      });
      setCommentText("");
      await refreshCommentsOnly();
    } finally {
      setCreatingComment(false);
    }
  }

  async function handleDeleteComment(cid: string) {
    if (!client) return;
    await adminApi.deleteComment(cid);
    await refreshCommentsOnly();
  }

  function startEditComment(c: ClientComment) {
    setEditingCommentId(c.id);
    setEditCommentText(c.text);
  }

  function cancelEditComment() {
    setEditingCommentId(null);
    setEditCommentText("");
  }

  async function handleUpdateComment(cid: string) {
    if (!editCommentText.trim()) return;
    setSaving(true);
    try {
      await adminApi.updateComment(cid, { text: editCommentText.trim() });
      cancelEditComment();
      await refreshCommentsOnly();
    } finally {
      setSaving(false);
    }
  }

  async function handleBindCard() {
    if (!client) return;
    const cardNumber = window.prompt("Номер карты");
    if (!cardNumber?.trim()) return;
    setBindingCard(true);
    try {
      await adminApi.bindCard(client.id, { cardNumber: cardNumber.trim() });
      await refreshClientOnly();
    } finally {
      setBindingCard(false);
    }
  }

  async function handleUnbindCard(cardNumber: string) {
    if (!client) return;
    setUnbindingCard(cardNumber);
    try {
      await adminApi.unbindCard(client.id, { cardNumber });
      await refreshClientOnly();
    } finally {
      setUnbindingCard(null);
    }
  }

  async function handleBindBracelet() {
    if (!client) return;
    const n = window.prompt("Номер браслета");
    if (!n?.trim()) return;
    setBindingBracelet(true);
    try {
      await adminApi.bindBracelet(client.id, { braceletNumber: n.trim() });
      await refreshClientOnly();
    } finally {
      setBindingBracelet(false);
    }
  }

  async function handleUnbindBracelet(braceletNumber: string) {
    if (!client) return;
    setUnbindingBracelet(braceletNumber);
    try {
      await adminApi.unbindBracelet(client.id, { braceletNumber });
      await refreshClientOnly();
    } finally {
      setUnbindingBracelet(null);
    }
  }

  async function handleSellMembership() {
    if (!client) return;
    const mid = window.prompt("ID тарифа абонемента (мок: 1)", "1");
    if (!mid?.trim()) return;
    const n = Number(mid);
    if (!Number.isFinite(n)) return;
    await adminApi.createClientMembership({
      client_id: client.id,
      membership_id: n,
      sale_date: new Date().toISOString()
    });
    await refreshMembershipsOnly();
  }

  async function handleDeleteClientMembership(membershipRowId: unknown) {
    const num = Number(membershipRowId);
    if (!Number.isFinite(num)) return;
    if (!window.confirm("Удалить абонемент клиента?")) return;
    await adminApi.deleteClientMembership(num);
    await refreshMembershipsOnly();
  }

  if (loading) {
    return (
      <div className="p-8">
        <p className="opacity-70">Загрузка данных клиента…</p>
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="space-y-4 p-8">
        <p className="text-red-600">{error || "Клиент не найден"}</p>
        <Link href={backHref} className="text-[#003F93] underline">
          {backLabel}
        </Link>
      </div>
    );
  }

  const visitRows = visits.filter((v): v is Record<string, unknown> => v !== null && typeof v === "object");

  return (
    <div className="page__main w-full max-w-none space-y-6">
      <Link href={backHref} className="inline-block text-sm text-[#003F93] hover:underline">
        {backLabel}
      </Link>

      {/* Шапка — структура как в Nuxt `client-detail__head` */}
      <div className={glass}>
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#003F93]/20 text-lg font-bold">
            {client.initials}
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold">{client.name}</h1>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  inClub ? "bg-green-500/20 text-green-300" : "bg-white/10 text-gray-300"
                }`}
              >
                {inClub ? "В клубе" : "Не в клубе"}
              </span>
            </div>
            <p className="text-sm opacity-80">{client.phone}</p>
            {client.tags.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-gray-400">Теги клиента:</span>
                {client.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-white/10 px-2 py-0.5 text-gray-200">
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          <div className="flex min-w-[200px] flex-col gap-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-white/10 px-2 py-1 text-xs text-gray-200">
                Баланс: {client.balance}
              </span>
              <span
                className={`rounded px-2 py-1 text-xs ${
                  client.status.tone === "success" ? "bg-green-500/15 text-green-200" : "bg-white/10 text-gray-200"
                }`}
              >
                {client.status.label}
              </span>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => void toggleActive()}
              className="flex max-w-xs items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-left text-xs text-gray-200 hover:bg-white/10 disabled:opacity-50"
            >
              <span
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                  client.isActive ? "bg-green-600/80" : "bg-white/20"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    client.isActive ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </span>
              <span>{client.isActive ? "Активен" : "Неактивен"}</span>
            </button>
            <div className="text-xs text-gray-400">
              <div className="font-medium text-gray-300">Менеджер</div>
              <div className="text-gray-200">
                {client.manager && client.manager !== "—" ? client.manager : "Не назначен"}
              </div>
            </div>
          </div>
        </div>
      </div>

      <nav className={`flex flex-wrap gap-2 ${glass} !py-2`}>
        {CLIENT_TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3 py-1.5 text-sm ${
              tab === t ? "bg-[#003F93] text-white" : "text-gray-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            {t}
          </button>
        ))}
      </nav>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_minmax(280px,400px)]">
        <div className="detail-main space-y-4">
          {tab === "Профиль" ? (
            <>
              <section className={`${glass} space-y-4`}>
                <div className="space-y-6">
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-gray-200">💳 Карты</span>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-gray-200 hover:bg-white/10 disabled:opacity-50"
                        disabled={bindingCard}
                        onClick={() => void handleBindCard()}
                      >
                        <span>+</span>
                        <span>{bindingCard ? "Привязка..." : "Добавить карту"}</span>
                      </button>
                    </div>
                    {cardNumbers.length > 0 ? (
                      <ul className="space-y-2">
                        {cardNumbers.map((num) => (
                          <li
                            key={num}
                            className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm"
                          >
                            <span>{num}</span>
                            <button
                              type="button"
                              className="text-red-400 hover:underline disabled:opacity-50"
                              disabled={unbindingCard === num}
                              onClick={() => void handleUnbindCard(num)}
                              title="Удалить карту"
                            >
                              {unbindingCard === num ? "..." : "✕"}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500">Нет привязанных карт</p>
                    )}
                  </div>
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-gray-200">⌚ Браслеты</span>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-gray-200 hover:bg-white/10 disabled:opacity-50"
                        disabled={bindingBracelet}
                        onClick={() => void handleBindBracelet()}
                      >
                        <span>+</span>
                        <span>{bindingBracelet ? "Привязка..." : "Добавить браслет"}</span>
                      </button>
                    </div>
                    {braceletNumbers.length > 0 ? (
                      <ul className="space-y-2">
                        {braceletNumbers.map((num) => (
                          <li
                            key={num}
                            className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm"
                          >
                            <span>{num}</span>
                            <button
                              type="button"
                              className="text-red-400 hover:underline disabled:opacity-50"
                              disabled={unbindingBracelet === num}
                              onClick={() => void handleUnbindBracelet(num)}
                              title="Удалить браслет"
                            >
                              {unbindingBracelet === num ? "..." : "✕"}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500">Нет привязанных браслетов</p>
                    )}
                  </div>
                </div>
              </section>

              <section className={`${glass} space-y-5`}>
                <h2 className="text-lg font-semibold tracking-tight">Профиль</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Дата рождения</div>
                    <div className="mt-1 text-sm text-gray-100">{displayField(client.birthDate)}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Дата регистрации</div>
                    <div className="mt-1 text-sm text-gray-100">{displayField(client.registrationDate)}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Последнее посещение</div>
                    <div className="mt-1 text-sm text-gray-100">{displayField(client.lastVisit)}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Возраст</div>
                    <div className="mt-1 text-sm text-gray-100">
                      {displayField(client.age)} {client.age && client.age !== "—" ? "лет" : ""}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Вес</div>
                    <div className="mt-1 text-sm text-gray-100">{displayField(client.weight)}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Рост</div>
                    <div className="mt-1 text-sm text-gray-100">{displayField(client.height)}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Работа</div>
                    <div className="mt-1 text-sm text-gray-100">{displayField(client.jobTitle)}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Дети</div>
                    <div className="mt-1 text-sm text-gray-100">{displayField(client.children)}</div>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Интересы</div>
                    <div className="mt-1 text-sm text-gray-100">{displayField(client.interests)}</div>
                  </div>
                </div>
              </section>

              <section className={`${glass} space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold">Абонемент</h3>
                  <button
                    type="button"
                    className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-100 hover:bg-amber-500/20"
                    onClick={() => void handleSellMembership()}
                  >
                    🎫 Продать абонемент
                  </button>
                </div>
                {frozenMembership ? (
                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/30 p-4 text-sm">
                    <div className="font-medium text-cyan-200">❄️ Абонемент заморожен</div>
                    <p className="mt-2 text-gray-200">{membershipName(frozenMembership)}</p>
                    {frozenMembership.freeze_reason ? (
                      <p className="mt-1 text-xs text-gray-400">Причина: {String(frozenMembership.freeze_reason)}</p>
                    ) : null}
                  </div>
                ) : activeMemberships.length > 0 ? (
                  <ul className="space-y-3">
                    {activeMemberships.map((m) => (
                      <li key={String(m.id)} className="rounded-lg border border-white/10 bg-black/20 p-3 text-sm">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="font-medium text-gray-100">{membershipName(m)}</div>
                            <div className="mt-1 text-xs text-gray-400">
                              {m.expiration_date
                                ? `Действует до: ${formatIsoDate(m.expiration_date)}`
                                : "Активен"}
                              {m.activation_date ? ` · Активирован: ${formatIsoDate(m.activation_date)}` : null}
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              title="Удалить"
                              className="rounded border border-white/10 px-2 py-1 text-xs hover:bg-white/10"
                              onClick={() => void handleDeleteClientMembership(m.id)}
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500">Абонементов пока еще нет</p>
                )}
                {client.notes ? (
                  <p className="text-sm text-gray-300">{client.notes}</p>
                ) : !frozenMembership && activeMemberships.length === 0 ? (
                  <p className="text-sm text-gray-500">Дополнительной информации пока нет.</p>
                ) : null}
              </section>
            </>
          ) : null}

          {tab === "Тренировки" ? (
            <section className={glass}>
              <p className="text-sm text-gray-500">
                Раздел в разработке. Скоро появится расписание и прогресс тренировок.
              </p>
            </section>
          ) : null}

          {tab === "Звонки" ? (
            <section className={`${glass} space-y-4`}>
              <h2 className="text-lg font-semibold">Звонки</h2>
              {calls.length === 0 ? (
                <p className="text-sm text-gray-500">Звонков пока нет.</p>
              ) : (
                <p className="text-sm text-gray-500">Список звонков (мок): данные в разработке для React.</p>
              )}
            </section>
          ) : null}

          {tab === "WhatsApp" ? (
            <section className={glass}>
              <p className="text-sm text-gray-500">
                История переписки и быстрые шаблоны сообщений для WhatsApp. Раздел будет подключён к API.
              </p>
            </section>
          ) : null}

          {tab === "Telegram" ? (
            <section className={glass}>
              <p className="text-sm text-gray-500">
                Сводка по сообщениям и авторассылкам в Telegram. Раздел будет подключён к API.
              </p>
            </section>
          ) : null}

          {tab === "История покупок" ? (
            <section className={`${glass} space-y-4`}>
              <h2 className="text-lg font-semibold">История абонементов</h2>
              {membershipRows.length === 0 ? (
                <p className="text-sm text-gray-500">История абонементов пока пуста.</p>
              ) : (
                <ul className="space-y-4">
                  {membershipRows.map((m) => (
                    <li key={String(m.id)} className="rounded-lg border border-white/10 bg-black/20 p-4 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-gray-100">{membershipName(m)}</span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-gray-300">
                          {String(m.status ?? "—")}
                        </span>
                      </div>
                      <dl className="mt-3 space-y-1 text-xs text-gray-400">
                        <div className="flex justify-between gap-2">
                          <dt>Дата покупки</dt>
                          <dd className="text-gray-200">{formatIsoDate(m.sale_date)}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt>Дата активации</dt>
                          <dd className="text-gray-200">
                            {m.activation_date ? formatIsoDate(m.activation_date) : "Не активирован"}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt>Дата окончания</dt>
                          <dd className="text-gray-200">
                            {m.expiration_date ? formatIsoDate(m.expiration_date) : "Без ограничений"}
                          </dd>
                        </div>
                      </dl>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          {tab === "История проходов" ? (
            <section className={`${glass} space-y-4`}>
              <h2 className="text-lg font-semibold">История проходов</h2>
              {visitRows.length === 0 ? (
                <p className="text-sm text-gray-500">История посещений пока пуста.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-gray-400">
                        <th className="py-2 pr-2">Вход</th>
                        <th className="py-2 pr-2">Выход</th>
                        <th className="py-2 pr-2">Абонемент</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visitRows.map((visit, idx) => (
                        <tr key={String(visit.id ?? `visit-${idx}`)} className="border-b border-white/5 text-gray-200">
                          <td className="py-2 pr-2">{formatIsoDate(visit.check_in_time)}</td>
                          <td className="py-2 pr-2">
                            {visit.check_out_time ? formatIsoDate(visit.check_out_time) : "В клубе"}
                          </td>
                          <td className="py-2 pr-2">{visit.membership_id != null ? String(visit.membership_id) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : null}

          {tab === "Документы" ? (
            <section className={`${glass} space-y-4`}>
              <header className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Документы</h2>
                {client.passport ? <span className="text-xs text-gray-400">Паспорт</span> : null}
              </header>
              {client.passport ? (
                <ul className="space-y-2 text-sm">
                  <li className="flex justify-between gap-2 border-b border-white/5 py-2">
                    <span className="text-gray-400">Серия</span>
                    <span>{client.passport.series}</span>
                  </li>
                  <li className="flex justify-between gap-2 border-b border-white/5 py-2">
                    <span className="text-gray-400">Номер</span>
                    <span>{client.passport.number}</span>
                  </li>
                  <li className="flex justify-between gap-2 border-b border-white/5 py-2">
                    <span className="text-gray-400">Дата выдачи</span>
                    <span>{client.passport.issuedDate}</span>
                  </li>
                  <li className="flex justify-between gap-2 py-2">
                    <span className="text-gray-400">Кем выдан</span>
                    <span>{client.passport.issuedBy}</span>
                  </li>
                </ul>
              ) : (
                <p className="text-sm text-gray-500">Данные паспорта не указаны.</p>
              )}
            </section>
          ) : null}

          {tab === "Автомобиль" ? (
            <section className={glass}>
              {client.automobile.length > 0 ? (
                <ul className="space-y-2 text-sm">
                  {client.automobile.map((auto) => (
                    <li key={auto.label} className="flex justify-between gap-2 border-b border-white/5 py-2 last:border-0">
                      <span className="text-gray-400">{auto.label}</span>
                      <span className="text-gray-100">{auto.value}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">Информация об автомобиле отсутствует.</p>
              )}
            </section>
          ) : null}
        </div>

        {/* Сайдбар: комментарии + контакты — как `detail-aside` в Nuxt */}
        <aside className="detail-aside space-y-4">
          <section className={`${glass} space-y-4`}>
            <form className="space-y-3" onSubmit={(e) => void handleCreateComment(e)}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-gray-200">Новый комментарий</span>
                {creatingComment ? <span className="text-xs text-gray-500">Сохраняем…</span> : null}
              </div>
              <textarea
                className="min-h-[80px] w-full rounded-xl border border-white/15 bg-black/20 p-3 text-sm text-gray-100"
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={creatingComment || !commentText.trim()}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#003F93] px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                  <span>＋</span>
                  <span>Сохранить комментарий</span>
                </button>
              </div>
            </form>
            {comments.length > 0 ? (
              <ul className="space-y-3">
                {comments.map((c) => (
                  <li key={c.id} className="rounded-lg border border-white/10 bg-black/20 p-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs text-gray-500">
                        <span className="text-gray-400">Менеджер:</span>{" "}
                        {formatCommentDate(c.updatedAt || c.createdAt)}
                      </div>
                      <div className="flex gap-1">
                        {editingCommentId !== c.id ? (
                          <button
                            type="button"
                            className="text-gray-400 hover:text-white"
                            aria-label="Редактировать комментарий"
                            onClick={() => startEditComment(c)}
                          >
                            ✎
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className="text-red-400 hover:underline"
                          aria-label="Удалить комментарий"
                          onClick={() => void handleDeleteComment(c.id)}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 font-medium text-gray-200">{c.managerName}</p>
                    <div className="my-2 border-t border-white/10" />
                    {editingCommentId === c.id ? (
                      <div className="space-y-2">
                        <textarea
                          className="min-h-[72px] w-full rounded-lg border border-white/15 bg-black/30 p-2 text-sm"
                          rows={3}
                          value={editCommentText}
                          onChange={(e) => setEditCommentText(e.target.value)}
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="rounded-lg border border-white/15 px-3 py-1 text-xs"
                            onClick={cancelEditComment}
                          >
                            Отмена
                          </button>
                          <button
                            type="button"
                            disabled={saving || !editCommentText.trim()}
                            className="rounded-lg bg-[#003F93] px-3 py-1 text-xs text-white disabled:opacity-50"
                            onClick={() => void handleUpdateComment(c.id)}
                          >
                            {saving ? "Сохраняем…" : "Сохранить"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-200">{c.text}</p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">Комментариев пока нет.</p>
            )}
          </section>

          <section className={`${glass} space-y-4`}>
            <h2 className="text-lg font-semibold">Контакты</h2>
            <div className="grid gap-4 text-sm">
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Телефон</div>
                <div className="mt-1 text-gray-100">{displayField(client.phone)}</div>
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Доп. телефон</div>
                <div className="mt-1 whitespace-pre-line text-gray-100">{displayField(client.additionalPhone)}</div>
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Email</div>
                <div className="mt-1 text-gray-100">{displayField(client.email)}</div>
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Telegram</div>
                <div className="mt-1 text-gray-100">{displayField(client.telegram)}</div>
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Instagram</div>
                <div className="mt-1 text-gray-100">{displayField(client.instagram)}</div>
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Адрес клиента</div>
                <div className="mt-1 whitespace-pre-line text-gray-100">{displayField(client.address)}</div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
