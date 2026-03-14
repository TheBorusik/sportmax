import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ProfileData {
  birthDate?: string;
  family?: string;
  car?: string;
  weight?: string;
  height?: string;
  address?: string;
  city?: string;
  gender?: string;
}

interface ProfileState {
  profile: ProfileData;
  updateProfile: (data: Partial<ProfileData>) => void;
}

const storage = {
  getItem: (name: string) => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(name);
  },
  setItem: (name: string, value: string) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(name, value);
  },
  removeItem: (name: string) => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(name);
  },
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: {},
      updateProfile: (data) =>
        set((s) => ({
          profile: { ...s.profile, ...data },
        })),
    }),
    {
      name: "cabinet-profile",
      storage: {
        getItem: (name) => {
          const str = storage.getItem(name);
          return str ? { state: JSON.parse(str) } : null;
        },
        setItem: (name, value) =>
          storage.setItem(name, JSON.stringify(value.state)),
        removeItem: (name) => storage.removeItem(name),
      },
    }
  )
);
