import type { MealType } from "../data/types";
import { useLocalStorage } from "./useLocalStorage";

export interface DiaryEntry {
  id: string;
  dishId: string;
  servings: number;
}

export type DiaryDay = Partial<Record<MealType, DiaryEntry[]>>;

interface DiaryStorage {
  date: string;
  entries: DiaryDay;
}

function todayKey(): string {
  return new Date().toDateString();
}

/** A simple day-by-day food diary, reset automatically when the calendar date changes. */
export function useFoodDiary() {
  const [storage, setStorage] = useLocalStorage<DiaryStorage>("btr-kitchen-food-diary", {
    date: todayKey(),
    entries: {},
  });

  const today = todayKey();
  const entries: DiaryDay = storage.date === today ? storage.entries : {};

  const addEntry = (mealType: MealType, dishId: string, servings: number) => {
    const current = storage.date === today ? storage.entries : {};
    const list = current[mealType] ?? [];
    const next: DiaryDay = {
      ...current,
      [mealType]: [...list, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, dishId, servings }],
    };
    setStorage({ date: today, entries: next });
  };

  const removeEntry = (mealType: MealType, entryId: string) => {
    const current = storage.date === today ? storage.entries : {};
    const list = (current[mealType] ?? []).filter((e) => e.id !== entryId);
    setStorage({ date: today, entries: { ...current, [mealType]: list } });
  };

  return { entries, addEntry, removeEntry };
}
