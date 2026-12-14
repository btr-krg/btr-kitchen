export * from "./types";
export * from "./filters";
export * from "./cost";
export * from "./pantry";
export * from "./shoppingList";
export * from "./menu";
export * from "./budget";
export * from "./rebuild";

import type { Dish, Product } from "../data/types";
import { estimateBudget } from "./budget";
import { generateMenu, type GenerateMenuOptions } from "./menu";
import type { MenuResult, SurveyAnswers } from "./types";

export interface PlanResult {
  fits: boolean;
  menu: MenuResult | null;
  budget: ReturnType<typeof estimateBudget>;
  /** If the budget doesn't cover the requested period, a menu for the affordable number of days. */
  fallbackMenu: MenuResult | null;
}

export interface PlanMenuOptions extends Pick<GenerateMenuOptions, "seed" | "rejectionCounts" | "favoriteIds"> {}

/**
 * Top-level entry point used by the UI: builds the requested menu, and if the
 * budget can't cover it, also builds a fallback menu for however many days it
 * actually can afford.
 */
export function planMenu(
  dishes: Dish[],
  products: Product[],
  answers: SurveyAnswers,
  options: PlanMenuOptions = {},
): PlanResult {
  const budget = estimateBudget(dishes, products, answers);

  if (budget.fits) {
    const menu = generateMenu(dishes, products, answers, options);
    return { fits: true, menu, budget, fallbackMenu: null };
  }

  const fallbackMenu =
    budget.affordableDays > 0
      ? generateMenu(dishes, products, { ...answers, days: budget.affordableDays }, options)
      : null;

  return { fits: false, menu: null, budget, fallbackMenu };
}
