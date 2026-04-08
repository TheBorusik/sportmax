import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  phone: string;
  name: string;
  email?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (phone: string, name?: string) => void;
  logout: () => void;
  updateUser: (data: Partial<Pick<User, "name" | "phone" | "email">>) => void;
}

const sessionStorage = {
  getItem: (name: string) => {
    if (typeof window === "undefined") return null;
    return window.sessionStorage.getItem(name);
  },
  setItem: (name: string, value: string) => {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(name, value);
  },
  removeItem: (name: string) => {
    if (typeof window === "undefined") return;
    window.sessionStorage.removeItem(name);
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (phone, name = "Участник") =>
        set({ user: { phone, name }, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      updateUser: (data) =>
        set((s) => ({
          user: s.user ? { ...s.user, ...data } : null,
        })),
    }),
    {
      name: "cabinet-auth",
      storage: {
        getItem: (name) => {
          const str = sessionStorage.getItem(name);
          return str ? { state: JSON.parse(str) } : null;
        },
        setItem: (name, value) =>
          sessionStorage.setItem(name, JSON.stringify(value.state)),
        removeItem: (name) => sessionStorage.removeItem(name),
      },
    }
  )
);
