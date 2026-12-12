import type { Dish, Product } from "../data/types";
import { generateMenu } from "./menu";
import { rebuildFromSlots } from "./rebuild";
import type { BudgetEstimate, SurveyAnswers } from "./types";

/**
 * Finds the cheapest viable plan for the requested period (ignoring "love"
 * preference bias, since we want an objective minimum), and reports how many
 * of the requested days the given budget actually covers.
 *
 * Affordability is checked against the real, package-rounded shopping-list
 * total for each prefix of days — not a sum of per-slot marginal costs —
 * so `affordableDays` can never contradict `fits`/`minCostForRequestedDays`.
 */
export function estimateBudget(
  allDishes: Dish[],
  products: Product[],
  answers: SurveyAnswers,
): BudgetEstimate {
  const cheapestMenu = generateMenu(allDishes, products, answers, { ignoreLoveBias: true });
  const minCostForRequestedDays = cheapestMenu.totalKzt;

  let affordableDays = 0;
  for (let day = 1; day <= answers.days; day++) {
    const prefixSlots = cheapestMenu.slots.filter((s) => s.day <= day);
    const rebuilt = rebuildFromSlots(prefixSlots, products, { ...answers, days: day });
    if (rebuilt.totalKzt <= answers.budgetKzt) {
      affordableDays = day;
    } else {
      break;
    }
  }

  const minCostPerDay = answers.days > 0 ? minCostForRequestedDays / answers.days : 0;

  return {
    fits: answers.budgetKzt > 0 ? minCostForRequestedDays <= answers.budgetKzt : true,
    minCostForRequestedDays,
    affordableDays,
    minCostPerDay,
  };
}
