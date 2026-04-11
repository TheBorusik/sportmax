/**
 * Типы клиента админки (как в `new-site-admin-old/app/data/clients.ts`).
 * Держим отдельно от Nuxt, чтобы не тянуть Vue-репозиторий в импортах.
 */

export type ClientStatusTone = "success" | "info" | "warning" | "danger" | "vip";

export interface PassportInfo {
  series: string;
  number: string;
  issuedDate: string;
  issuedBy: string;
}

export interface AutomobileEntry {
  label: string;
  value: string;
}

export interface ClientRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  additionalPhone: string;
  telegram: string;
  address: string;
  firstName: string;
  middleName: string;
  lastName: string;
  membership: string;
  status: { label: string; tone: ClientStatusTone };
  manager: string;
  lastVisit: string;
  registrationDate: string;
  birthDate: string;
  age: string;
  weight: string;
  weightValue: number | null;
  height: string;
  heightValue: number | null;
  balance: string;
  interests: string;
  jobTitle: string;
  children: string;
  tags: string[];
  comments: string;
  notes?: string;
  passport?: PassportInfo | null;
  isActive: boolean;
  automobile: AutomobileEntry[];
  instagram: string;
  initials: string;
  extra?: Record<string, unknown> | null;
}

export interface ClientComment {
  id: string;
  text: string;
  createdAt: string | null;
  updatedAt: string | null;
  managerId: number | null;
  managerName: string;
}

export interface CommentInput {
  clientId: number;
  managerId: number | null;
  text: string;
}
