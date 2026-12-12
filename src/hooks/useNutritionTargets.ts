import { useLocalStorage } from "./useLocalStorage";

export interface NutritionTargets {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

const DEFAULT_TARGETS: NutritionTargets = { calories: 2000, protein: 90, fat: 70, carbs: 250 };

export function useNutritionTargets() {
  const [targets, setTargets] = useLocalStorage<NutritionTargets>("btr-kitchen-nutrition-targets", DEFAULT_TARGETS);
  return { targets, setTargets };
}
