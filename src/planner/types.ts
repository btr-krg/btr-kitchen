import type { Allergen, Appliance, Dish, MealType } from "../data/types";

export type ChildAgeGroup = "1-3" | "4-10" | "11+";

export const CHILD_PORTION_COEFFICIENT: Record<ChildAgeGroup, number> = {
  "1-3": 0.5,
  "4-10": 0.7,
  "11+": 0.9,
};

export interface Child {
  ageGroup: ChildAgeGroup;
}

export type PantryLevel = "little" | "half" | "full";

export const PANTRY_LEVEL_FRACTION: Record<PantryLevel, number> = {
  little: 0.2,
  half: 0.5,
  full: 1,
};

export type DishRating = "love" | "ok" | "avoid";

export interface SurveyAnswers {
  adults: number;
  children: Child[];
  days: number;
  mealTypes: MealType[];
  allergies: Allergen[];
  dislikedProductIds: string[];
  dishRatings: Record<string, DishRating>;
  pantry: Record<string, PantryLevel>;
  appliances: Appliance[];
  budgetKzt: number;
}

export const DEFAULT_APPLIANCES: Appliance[] = ["плита_газ", "кастрюля", "сковорода"];

export function createEmptySurveyAnswers(): SurveyAnswers {
  return {
    adults: 1,
    children: [],
    days: 7,
    mealTypes: ["завтрак", "обед", "ужин"],
    allergies: [],
    dislikedProductIds: [],
    dishRatings: {},
    pantry: {},
    appliances: [...DEFAULT_APPLIANCES],
    budgetKzt: 0,
  };
}

export interface ShoppingListLine {
  productId: string;
  neededBaseAmount: number;
  fromPantryBaseAmount: number;
  toBuyBaseAmount: number;
  packagesToBuy: number;
  costKzt: number;
  department: string;
  alreadyHome: boolean;
}

export interface ShoppingList {
  lines: ShoppingListLine[];
  totalKzt: number;
}

export interface MealSlot {
  day: number;
  mealType: MealType;
  dish: Dish;
  /** A side (гарнир/салат) paired with a "второе" main course so the meal has veg/grain too. */
  sideDish?: Dish;
  sideCostKzt?: number;
  isLeftover: boolean;
  costKzt: number;
}

export interface MenuResult {
  slots: MealSlot[];
  totalKzt: number;
  shoppingList: ShoppingList;
  pantrySavingsKzt: number;
  batchCookingSavingsKzt: number;
  batchCookingPlan: BatchCookingNote[];
  days: number;
}

export interface BatchCookingNote {
  day: number;
  day2: number;
  dishId: string;
}

export interface BudgetEstimate {
  fits: boolean;
  minCostForRequestedDays: number;
  affordableDays: number;
  minCostPerDay: number;
}
