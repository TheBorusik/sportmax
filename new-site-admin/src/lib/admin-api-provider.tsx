"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createAdminMockApi, type AdminApi } from "@/lib/admin-api-with-mocks";

const AdminApiContext = createContext<AdminApi | null>(null);

export function AdminApiProvider({ children }: { children: ReactNode }) {
  const api = useMemo(() => createAdminMockApi(), []);
  return <AdminApiContext.Provider value={api}>{children}</AdminApiContext.Provider>;
}

export function useAdminApi(): AdminApi {
  const ctx = useContext(AdminApiContext);
  if (!ctx) {
    throw new Error("useAdminApi: оберните дерево в <AdminApiProvider>");
  }
  return ctx;
}
