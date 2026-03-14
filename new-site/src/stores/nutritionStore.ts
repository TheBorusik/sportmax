import { create } from "zustand";
import { persist } from "zustand/middleware";

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export type MealEntry = {
  id: string;
  type: MealType;
  time: string;
  name: string;
  calories?: number;
};

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

type MealsByDate = Record<string, MealEntry[]>;

interface NutritionState {
  meals: MealsByDate;
  addMeal: (date: Date, meal: Omit<MealEntry, "id">) => void;
  removeMeal: (date: Date, mealId: string) => void;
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

export const useNutritionStore = create<NutritionState>()(
  persist(
    (set) => ({
      meals: {},
      addMeal: (date, meal) =>
        set((state) => {
          const key = dateKey(date);
          const existing = state.meals[key] ?? [];
          const newMeal: MealEntry = {
            ...meal,
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          };
          return {
            meals: { ...state.meals, [key]: [...existing, newMeal].sort((a, b) => a.time.localeCompare(b.time)) },
          };
        }),
      removeMeal: (date, mealId) =>
        set((state) => {
          const key = dateKey(date);
          const existing = state.meals[key] ?? [];
          return {
            meals: {
              ...state.meals,
              [key]: existing.filter((m) => m.id !== mealId),
            },
          };
        }),
    }),
    {
      name: "cabinet-nutrition",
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
