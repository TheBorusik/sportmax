"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ADMIN_SESSION_COOKIE } from "@/lib/admin-constants";
import { useAdminApi } from "@/lib/admin-api-provider";

type StoredUser = {
  id?: number;
  first_name?: string;
  last_name?: string;
  phone?: string;
};

function readStoredUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("currentUser");
    if (!raw) return null;
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

function userDisplayName(u: StoredUser): string {
  const f = String(u.first_name ?? "").trim();
  const l = String(u.last_name ?? "").trim();
  if (f || l) return [f, l].filter(Boolean).join(" ").trim();
  return "Администратор";
}

function userInitials(u: StoredUser): string {
  const f = String(u.first_name ?? "").trim();
  const l = String(u.last_name ?? "").trim();
  if (f && l) return (f.charAt(0) + l.charAt(0)).toUpperCase();
  const full = userDisplayName(u);
  const parts = full.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0]!.charAt(0) + parts[1]!.charAt(0)).toUpperCase();
  if (full.length >= 2) return full.slice(0, 2).toUpperCase();
  return "A";
}

export function AdminShellHeader() {
  const router = useRouter();
  const adminApi = useAdminApi();
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    function syncFromStorage() {
      setUser(readStoredUser());
    }
    syncFromStorage();
    function onStorage(e: StorageEvent) {
      if (e.key === "currentUser" || e.key === null) syncFromStorage();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  async function handleLogout() {
    await adminApi.logout();
    localStorage.removeItem("currentUser");
    document.cookie = `${ADMIN_SESSION_COOKIE}=; path=/; max-age=0`;
    setUser(null);
    router.replace("/login");
  }

  const displayName = user ? userDisplayName(user) : "…";
  const initials = user ? userInitials(user) : "—";

  return (
    <header className="flex shrink-0 items-center gap-4 border-b border-white/10 bg-[#1B1C24] px-4 py-3 sm:px-6">
      <span className="hidden flex-1 text-sm text-gray-500 sm:inline">Панель управления</span>
      <div className="ml-auto flex items-center gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#003F93] text-sm font-bold text-white"
          aria-hidden
        >
          {initials}
        </div>
        <div className="min-w-0 text-right">
          <div className="truncate text-sm font-medium text-gray-100">{displayName}</div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="text-xs text-gray-400 transition hover:text-white"
          >
            Выйти
          </button>
        </div>
      </div>
    </header>
  );
}
