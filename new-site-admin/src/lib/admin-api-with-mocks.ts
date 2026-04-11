/**
 * Единый слой админ-API со статичными моками (фаза 0, ТЗ ADMIN_UI_REACT_MIGRATION).
 * Все бывшие $fetch / fetch('/api/…') / Supabase-чтения клиентов должны перейти на методы AdminApi.
 */
import { getInitials } from "@/lib/getInitials";
import type { ClientComment, ClientRecord, CommentInput } from "@/lib/admin-client-types";
import {
  ensureExtraRecord,
  getBraceletNumbersFromExtra,
  getCardNumbersFromExtra
} from "@/lib/client-extra-helpers";

export { ADMIN_SESSION_COOKIE } from "@/lib/admin-constants";

const MOCK_DELAY_MS = 0;

function delay<T>(value: T, ms = MOCK_DELAY_MS): Promise<T> {
  if (ms <= 0) return Promise.resolve(value);
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

// ——— статичные данные (тот же файл, по ТЗ) ———

const MOCK_MANAGER = { id: 1, name: 'Мок-менеджер' };

const MOCK_CLIENTS: ClientRecord[] = [
  mockClientRow(1, 'Иванов Иван Иванович'),
  mockClientRow(2, 'Петрова Мария Сергеевна')
];

function mockClientRow(id: number, fullName: string): ClientRecord {
  const [lastName = '', firstName = '', middleName = ''] = fullName.split(' ');
  return {
    id,
    name: fullName,
    email: `user${id}@example.test`,
    phone: `+7900123456${id}`,
    additionalPhone: '—',
    telegram: '—',
    address: 'г. Москва, мок-адрес',
    firstName,
    middleName,
    lastName,
    membership: 'Мок-абонемент',
    status: { label: 'Активен', tone: 'success' },
    manager: MOCK_MANAGER.name,
    lastVisit: '01.04.2026',
    registrationDate: '01.01.2025',
    birthDate: '1990-01-01',
    age: '36',
    weight: '80 кг',
    weightValue: 80,
    height: '180 см',
    heightValue: 180,
    balance: '0 ₽',
    interests: '—',
    jobTitle: '—',
    children: '—',
    tags: ['мок'],
    comments: '—',
    notes: '',
    passport: null,
    isActive: true,
    automobile: [],
    instagram: '—',
    initials: getInitials(fullName),
    extra: { cards: [] as string[], bracelets: [] as string[] }
  };
}

let mockCommentsByClient: Record<number, ClientComment[]> = {
  1: [
    {
      id: 'c1',
      text: 'Мок-комментарий для клиента 1',
      createdAt: new Date().toISOString(),
      updatedAt: null,
      managerId: MOCK_MANAGER.id,
      managerName: MOCK_MANAGER.name
    }
  ]
};

let mockMembershipTypes: Array<Record<string, unknown>> = [
  {
    id: 1,
    name: 'По дням',
    requires_visit_count: false,
    requires_days_valid: true,
    code: 'daily',
    description: ''
  },
  {
    id: 2,
    name: 'По занятиям',
    requires_visit_count: true,
    requires_days_valid: false,
    code: 'visits',
    description: ''
  }
];

let mockMemberships: Array<Record<string, unknown>> = [
  {
    id: 1,
    name: 'Мок-абонемент 30 дней',
    price: 15000,
    is_active: true,
    membership_type_id: 1,
    membership_type: { id: 1, name: 'По дням' },
    type: 'daily',
    days_valid: 30,
    visit_count: null,
    description: 'Демо-тариф',
    features: null,
    is_promotional: false,
    valid_until_time: null
  }
];

let mockClientMemberships: Array<Record<string, unknown>> = [
  {
    id: 1,
    client_id: 1,
    membership_id: 1,
    sale_date: '2025-01-01T00:00:00.000Z',
    activation_date: '2025-01-01T00:00:00.000Z',
    expiration_date: '2026-01-01T00:00:00.000Z',
    frozen_at: null,
    unfrozen_at: null,
    freeze_reason: null,
    status: 'active',
    membership: { id: 1, name: 'Мок-абонемент', days_valid: 365, price: 15000 }
  }
];

/** Доп. поля профиля пользователя (как ответ GET /api/users/:id), сливаются в getUser. */
const mockUserProfileExtras: Record<number, Record<string, unknown>> = {};

/** Публичный контракт: копируется в React без изменения сигнатур. */
export interface AdminApi {
  // Auth
  login(credentials: { phone?: string; password?: string }): Promise<{
    success: boolean;
    user?: { id: number; phone: string; first_name: string; last_name: string; role: string };
  }>;
  logout(): Promise<void>;

  // Clients
  getClientsList(): Promise<ClientRecord[]>;
  getClientById(id: number): Promise<ClientRecord | null>;
  createClient(payload: Record<string, unknown>): Promise<{ success: boolean; client: { id: number } }>;
  getUser(id: number): Promise<Record<string, unknown>>;
  patchUser(id: number, body: Record<string, unknown>): Promise<{ success: boolean }>;
  bulkImportUsers(users: unknown[]): Promise<{ success: boolean; count: number; skipped?: number }>;
  updateClientStatus(id: number, body: Record<string, unknown>): Promise<{ id: number; isActive: boolean }>;
  bindCard(id: number, body: Record<string, unknown>): Promise<{ success: boolean }>;
  unbindCard(id: number, body?: Record<string, unknown>): Promise<{ success: boolean }>;
  bindBracelet(id: number, body: Record<string, unknown>): Promise<{ success: boolean }>;
  unbindBracelet(id: number, body?: Record<string, unknown>): Promise<{ success: boolean }>;

  // Comments & managers
  getComments(clientId: number): Promise<ClientComment[]>;
  createComment(input: CommentInput): Promise<{ success: boolean; id?: string }>;
  updateComment(id: string, body: Record<string, unknown>): Promise<{ success: boolean }>;
  deleteComment(id: string): Promise<{ success: boolean }>;
  getManagers(): Promise<Array<{ id: number; name: string }>>;

  // Per client
  getClientCalls(clientId: number): Promise<{ success: boolean; calls: unknown[] }>;
  getClientVisits(clientId: number): Promise<{ success: boolean; visits: unknown[] }>;
  getClientMembershipsForClient(clientId: number): Promise<{ success: boolean; memberships: unknown[] }>;
  getClientInClub(clientId: number): Promise<{ inClub: boolean }>;

  // Memberships catalog
  getMemberships(): Promise<{ success: boolean; memberships: unknown[] }>;
  getMembership(id: number): Promise<Record<string, unknown> | null>;
  createMembership(body: Record<string, unknown>): Promise<{ success: boolean }>;
  updateMembership(id: number, body: Record<string, unknown>): Promise<{ success: boolean }>;
  deleteMembership(id: number): Promise<{ success: boolean }>;

  // Membership types
  getMembershipTypes(): Promise<{ success: boolean; membershipTypes: unknown[] }>;
  createMembershipType(body: Record<string, unknown>): Promise<{ success: boolean; membershipType: unknown }>;
  deleteMembershipType(id: number): Promise<{ success: boolean }>;

  // Client memberships
  getClientMemberships(): Promise<{ success: boolean; clientMemberships: unknown[] }>;
  createClientMembership(body: Record<string, unknown>): Promise<{ success: boolean }>;
  updateClientMembership(id: number, body: Record<string, unknown>): Promise<{ success: boolean }>;
  deleteClientMembership(id: number): Promise<{ success: boolean }>;
  freezeClientMembership(membershipId: number, body?: Record<string, unknown>): Promise<{ success: boolean }>;
  unfreezeClientMembership(id: number): Promise<{ success: boolean }>;
  autoActivateClientMembership(): Promise<{ success: boolean }>;

  // Reception
  searchReceptionClients(query: string): Promise<Response>;
  receptionCheckIn(body: Record<string, unknown>): Promise<Response>;
  receptionCheckOut(visitId: number, body?: Record<string, unknown>): Promise<Response>;
  getReceptionClientsInClub(): Promise<Response>;
  notifyVisit(visitId: number, body?: Record<string, unknown>): Promise<{ success: boolean }>;
  complaintVisit(visitId: number, body: Record<string, unknown>): Promise<{
    success: boolean;
    visit: unknown;
    overstayMinutes?: number | null;
  }>;
  cardReaderCheck(): Promise<Response>;
  cardReaderPost(body: Record<string, unknown>): Promise<Response>;
  cleanupVisits(): Promise<{ success: boolean }>;

  // Mango
  getMangoCalls(queryParams: string): Promise<unknown>;
  mangoRecording(body: Record<string, unknown>): Promise<{
    success: boolean;
    url?: string;
    blob?: boolean;
    data?: string;
    contentType?: string;
  }>;
  mangoTranscribe(body: Record<string, unknown>): Promise<{ success: boolean; text: string; cached?: boolean }>;
  mangoCallReport(body: Record<string, unknown>): Promise<{
    success: boolean;
    recordingId?: string;
    report?: string;
    cached?: boolean;
  }>;
  mangoCampaignList(body: Record<string, unknown>): Promise<unknown>;
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export function createAdminMockApi(): AdminApi {
  return {
    async login(credentials) {
      const phone = String(credentials.phone ?? '').trim();
      const password = String(credentials.password ?? '');
      if (!phone || !password) {
        return delay({ success: false });
      }
      const user = {
        id: 1,
        phone,
        first_name: 'Мок',
        last_name: 'Администратор',
        role: 'admin'
      };
      return delay({ success: true, user });
    },

    async logout() {
      return delay(undefined);
    },

    async getClientsList() {
      return delay([...MOCK_CLIENTS]);
    },

    async getClientById(id) {
      return delay(MOCK_CLIENTS.find((c) => c.id === id) ?? null);
    },

    async createClient(payload: Record<string, unknown>) {
      const nextId = Math.max(0, ...MOCK_CLIENTS.map((c) => c.id)) + 1;
      const firstName = String(payload.firstName ?? "").trim();
      const middleName = String(payload.middleName ?? "").trim();
      const lastName = String(payload.lastName ?? "").trim();
      const phone = String(payload.phone ?? "").trim();
      const emailIn = String(payload.email ?? "").trim();
      const birthRaw = payload.birthDate;

      const fullName =
        [lastName, firstName, middleName].filter(Boolean).join(" ").trim() || "Новый клиент";

      let birthDate = "—";
      let age = "—";
      if (typeof birthRaw === "string" && birthRaw.trim()) {
        const d = new Date(birthRaw);
        if (!Number.isNaN(d.getTime())) {
          birthDate = d.toLocaleDateString("ru-RU");
          const today = new Date();
          let years = today.getFullYear() - d.getFullYear();
          const monthDiff = today.getMonth() - d.getMonth();
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < d.getDate())) {
            years -= 1;
          }
          age = String(Math.max(0, years));
        }
      }

      const registrationDate = new Date().toLocaleDateString("ru-RU");
      const base = mockClientRow(nextId, fullName);
      const row: ClientRecord = {
        ...base,
        phone: phone || base.phone,
        email: emailIn || base.email,
        firstName: firstName || base.firstName,
        middleName: middleName || base.middleName,
        lastName: lastName || base.lastName,
        birthDate,
        age,
        registrationDate,
        lastVisit: "—",
        membership: "—",
        tags: [],
        initials: getInitials(fullName)
      };

      MOCK_CLIENTS.push(row);
      return delay({ success: true, client: { id: nextId } });
    },

    async getUser(id) {
      const c = MOCK_CLIENTS.find((x) => x.id === id);
      const base: Record<string, unknown> = {
        id,
        email: c?.email ?? `user${id}@mock`,
        raw_user_meta_data: { full_name: c?.name ?? 'Мок' },
        phone: c?.phone ?? '',
        first_name: c?.firstName ?? '',
        last_name: c?.lastName ?? '',
        middle_name: c?.middleName ?? ''
      };
      const extra = mockUserProfileExtras[id] ?? {};
      return delay({ ...base, ...extra });
    },

    async patchUser(id, body) {
      mockUserProfileExtras[id] = { ...(mockUserProfileExtras[id] ?? {}), ...body };
      return delay({ success: true });
    },

    async bulkImportUsers(users) {
      const n = Array.isArray(users) ? users.length : 0;
      return delay({ success: true, count: n, skipped: 0 });
    },

    async updateClientStatus(id) {
      const c = MOCK_CLIENTS.find((x) => x.id === id);
      if (c) c.isActive = !c.isActive;
      return delay({ id, isActive: c?.isActive ?? true });
    },

    async bindCard(id, body) {
      const c = MOCK_CLIENTS.find((x) => x.id === id);
      const num = String(body.cardNumber ?? "").trim();
      if (c && num) {
        const ex = ensureExtraRecord(c.extra as Record<string, unknown>);
        const cards = [...getCardNumbersFromExtra(ex), num];
        c.extra = { ...ex, cards };
      }
      return delay({ success: true });
    },
    async unbindCard(id, body) {
      const c = MOCK_CLIENTS.find((x) => x.id === id);
      const num = String(body?.cardNumber ?? "").trim();
      if (c && num) {
        const ex = ensureExtraRecord(c.extra as Record<string, unknown>);
        const cards = getCardNumbersFromExtra(ex).filter((x) => x !== num);
        c.extra = { ...ex, cards };
      }
      return delay({ success: true });
    },
    async bindBracelet(id, body) {
      const c = MOCK_CLIENTS.find((x) => x.id === id);
      const num = String(body.braceletNumber ?? "").trim();
      if (c && num) {
        const ex = ensureExtraRecord(c.extra as Record<string, unknown>);
        const bracelets = [...getBraceletNumbersFromExtra(ex), num];
        c.extra = { ...ex, bracelets };
      }
      return delay({ success: true });
    },
    async unbindBracelet(id, body) {
      const c = MOCK_CLIENTS.find((x) => x.id === id);
      const num = String(body?.braceletNumber ?? "").trim();
      if (c && num) {
        const ex = ensureExtraRecord(c.extra as Record<string, unknown>);
        const bracelets = getBraceletNumbersFromExtra(ex).filter((x) => x !== num);
        c.extra = { ...ex, bracelets };
      }
      return delay({ success: true });
    },

    async getComments(clientId) {
      return delay([...(mockCommentsByClient[clientId] ?? [])]);
    },

    async createComment(input) {
      const list = mockCommentsByClient[input.clientId] ?? [];
      const id = `mc-${Date.now()}`;
      list.push({
        id,
        text: input.text,
        createdAt: new Date().toISOString(),
        updatedAt: null,
        managerId: input.managerId,
        managerName: MOCK_MANAGER.name
      });
      mockCommentsByClient = { ...mockCommentsByClient, [input.clientId]: list };
      return delay({ success: true, id });
    },

    async updateComment(id, body) {
      const text = typeof body.text === "string" ? body.text : null;
      if (text === null) return delay({ success: false });
      const nextMap = { ...mockCommentsByClient };
      for (const key of Object.keys(nextMap)) {
        const clientId = Number(key);
        const list = [...(nextMap[clientId] ?? [])];
        const idx = list.findIndex((c) => c.id === id);
        if (idx >= 0) {
          list[idx] = { ...list[idx], text, updatedAt: new Date().toISOString() };
          nextMap[clientId] = list;
          mockCommentsByClient = nextMap;
          return delay({ success: true });
        }
      }
      return delay({ success: false });
    },

    async deleteComment(id) {
      const nextMap = { ...mockCommentsByClient };
      for (const key of Object.keys(nextMap)) {
        const clientId = Number(key);
        const list = nextMap[clientId] ?? [];
        const next = list.filter((c) => c.id !== id);
        if (next.length !== list.length) {
          nextMap[clientId] = next;
          mockCommentsByClient = nextMap;
          return delay({ success: true });
        }
      }
      return delay({ success: true });
    },

    async getManagers() {
      return delay([MOCK_MANAGER]);
    },

    async getClientCalls() {
      return delay({ success: true, calls: [] });
    },

    async getClientVisits() {
      return delay({ success: true, visits: [] });
    },

    async getClientMembershipsForClient(clientId) {
      const rows = mockClientMemberships.filter((m) => Number(m.client_id) === clientId);
      return delay({ success: true, memberships: rows });
    },

    async getClientInClub(clientId) {
      return delay({ inClub: clientId === 1 });
    },

    async getMemberships() {
      return delay({ success: true, memberships: [...mockMemberships] });
    },

    async getMembership(id) {
      return delay((mockMemberships.find((m) => m.id === id) as Record<string, unknown>) ?? null);
    },

    async createMembership(body) {
      const nextId = Math.max(0, ...(mockMemberships.map((m) => Number(m.id)) || [0])) + 1;
      mockMemberships = [...mockMemberships, { id: nextId, ...body }];
      return delay({ success: true });
    },

    async updateMembership() {
      return delay({ success: true });
    },

    async deleteMembership(id) {
      mockMemberships = mockMemberships.filter((m) => m.id !== id);
      return delay({ success: true });
    },

    async getMembershipTypes() {
      return delay({ success: true, membershipTypes: [...mockMembershipTypes] });
    },

    async createMembershipType(body) {
      const nextId = Math.max(0, ...mockMembershipTypes.map((m) => Number(m.id))) + 1;
      const row = { id: nextId, ...body };
      mockMembershipTypes = [...mockMembershipTypes, row];
      return delay({ success: true, membershipType: row });
    },

    async deleteMembershipType(id) {
      mockMembershipTypes = mockMembershipTypes.filter((m) => m.id !== id);
      return delay({ success: true });
    },

    async getClientMemberships() {
      const clientMemberships = mockClientMemberships.map((row) => {
        const cid = Number(row.client_id);
        const rec = MOCK_CLIENTS.find((c) => c.id === cid);
        return {
          ...row,
          cards: row.cards ?? [],
          client: rec
            ? { id: rec.id, name: rec.name, phone: rec.phone }
            : { id: cid, name: 'Неизвестный клиент', phone: '' }
        };
      });
      return delay({ success: true, clientMemberships });
    },

    async createClientMembership(body) {
      const nextId = Math.max(0, ...mockClientMemberships.map((m) => Number(m.id))) + 1;
      const row = {
        id: nextId,
        client_id: body.client_id,
        membership_id: body.membership_id,
        sale_date: body.sale_date ?? new Date().toISOString(),
        activation_date: body.activation_date ?? null,
        expiration_date: body.expiration_date ?? null,
        frozen_at: null,
        unfrozen_at: null,
        freeze_reason: null,
        status: 'active',
        membership: mockMemberships.find((x) => x.id === body.membership_id) ?? {}
      };
      mockClientMemberships = [...mockClientMemberships, row];
      return delay({ success: true });
    },

    async updateClientMembership() {
      return delay({ success: true });
    },

    async deleteClientMembership(id) {
      mockClientMemberships = mockClientMemberships.filter((m) => m.id !== id);
      return delay({ success: true });
    },

    async freezeClientMembership() {
      return delay({ success: true });
    },

    async unfreezeClientMembership() {
      return delay({ success: true });
    },

    async autoActivateClientMembership() {
      return delay({ success: true });
    },

    async searchReceptionClients(query) {
      const q = query.toLowerCase();
      const hits = MOCK_CLIENTS.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          String(c.id).includes(q) ||
          (c.phone && c.phone.replace(/\D/g, '').includes(q.replace(/\D/g, '')))
      ).map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        cardNumber: `CARD${c.id}`
      }));
      return delay(jsonResponse(hits));
    },

    async receptionCheckIn() {
      return delay(jsonResponse({ success: true, visit: { id: 1 }, message: 'Клиент пропущен' }));
    },

    async receptionCheckOut(_visitId, _body) {
      void _visitId;
      void _body;
      return delay(jsonResponse({ success: true, message: 'Выход оформлен' }));
    },

    async getReceptionClientsInClub() {
      const clients = MOCK_CLIENTS.slice(0, 1).map((c) => ({
        id: c.id,
        visitId: 900 + c.id,
        name: c.name,
        membership: c.membership,
        checkInTime: new Date().toISOString(),
        validUntilTime: '22:00'
      }));
      return delay(jsonResponse({ clients, count: clients.length }));
    },

    async notifyVisit() {
      return delay({ success: true });
    },

    async complaintVisit(visitId, body) {
      return delay({
        success: true,
        visit: { id: visitId, ...body },
        overstayMinutes: null
      });
    },

    async cardReaderCheck() {
      return delay(jsonResponse({ ok: true, card: null, cardData: null }));
    },

    async cardReaderPost() {
      return delay(jsonResponse({ success: true }));
    },

    async cleanupVisits() {
      return delay({ success: true });
    },

    async getMangoCalls(queryParams: string) {
      const params = new URLSearchParams(queryParams.startsWith('?') ? queryParams.slice(1) : queryParams);
      return delay({
        success: true,
        dateFrom: params.get('dateFrom') ?? '',
        dateTo: params.get('dateTo') ?? '',
        count: 0,
        calls: []
      });
    },

    async mangoRecording(body: Record<string, unknown>) {
      void body;
      return delay({ success: true, url: undefined, blob: false });
    },

    async mangoTranscribe() {
      return delay({ success: true, text: 'Мок-транскрипт', cached: false });
    },

    async mangoCallReport(body: Record<string, unknown>) {
      return delay({
        success: true,
        recordingId: String(body.recordingId ?? ''),
        report: 'Мок-отчёт по звонку (заглушка).',
        cached: false
      });
    },

    async mangoCampaignList() {
      return delay({ success: true, list: [] });
    }
  };
}
