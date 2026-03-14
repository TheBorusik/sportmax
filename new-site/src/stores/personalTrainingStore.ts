import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface PersonalTrainingPackage {
  trainerId: number;
  packageName: string;
  totalSessions: number;
  sessionsLeft: number;
}

interface PersonalTrainingState {
  package: PersonalTrainingPackage | null;
}

const storage = {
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

export const usePersonalTrainingStore = create<PersonalTrainingState>()(
  persist<PersonalTrainingState>(
    () => ({
      package: null,
    }),
    {
      name: "cabinet-personal-training",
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
