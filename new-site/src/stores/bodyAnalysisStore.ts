import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Gender = "male" | "female";

export interface BodyComposition {
  weight: number;        // кг
  height: number;        // см
  bodyFat: number;       // % жира
  muscleMass: number;    // кг
  water: number;         // % воды
  boneMass: number;      // кг
  visceralFat: number;   // уровень висцерального жира 1-20
  bmi: number;           // ИМТ
  date: string;          // дата замера YYYY-MM-DD
}

interface BodyAnalysisState {
  gender: Gender | null;
  composition: BodyComposition | null;
  setGender: (g: Gender) => void;
  setComposition: (c: BodyComposition) => void;
  clearComposition: () => void;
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

export function calcBmi(weight: number, height: number): number {
  const h = height / 100;
  return Math.round((weight / (h * h)) * 10) / 10;
}

function getDefaultComposition(g: Gender): BodyComposition {
  const date = new Date().toISOString().slice(0, 10);
  return g === "male"
    ? {
        weight: 78,
        height: 178,
        bodyFat: 18,
        muscleMass: 32,
        water: 58,
        boneMass: 3.2,
        visceralFat: 6,
        bmi: 24.6,
        date,
      }
    : {
        weight: 62,
        height: 165,
        bodyFat: 24,
        muscleMass: 22,
        water: 52,
        boneMass: 2.4,
        visceralFat: 4,
        bmi: 22.8,
        date,
      };
}

export const useBodyAnalysisStore = create<BodyAnalysisState>()(
  persist(
    (set) => ({
      gender: "male",
      composition: getDefaultComposition("male"),
      setGender: (g) =>
        set({
          gender: g,
          composition: getDefaultComposition(g),
        }),
      setComposition: (c) => set({ composition: c }),
      clearComposition: () => set({ composition: null }),
    }),
    {
      name: "cabinet-body-analysis",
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
