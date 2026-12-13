import type { Dish } from "../data/types";
import { proteinGroupOf } from "../planner";

export type ExploreCategoryKey =
  | "breakfast"
  | "lunch"
  | "dinner"
  | "salads"
  | "soups"
  | "meat"
  | "fish"
  | "desserts"
  | "baking"
  | "quick";

const SWEET_HINTS = ["sahar", "varene", "med", "vanilnyi-sahar", "izyum"];
const SAVORY_HINTS = ["kartofel", "kapusta-belokochannaya", "farsh-myasnoi", "luk"];

function isDessert(dish: Dish): boolean {
  if (dish.category === "десерт") return true;
  if (dish.category !== "выпечка") return false;
  const ids = dish.ingredients.map((i) => i.productId);
  const hasSweet = ids.some((id) => SWEET_HINTS.includes(id));
  const hasSavoryFilling = ids.some((id) => SAVORY_HINTS.includes(id));
  return hasSweet && !hasSavoryFilling;
}

/**
 * Derived browse categories for the Home/Explore screen and the recipe
 * library filter bar. Every filter is computed from real dish fields
 * (mealTypes/category/tags/ingredients) — nothing here is placeholder data.
 */
export const EXPLORE_CATEGORIES: { key: ExploreCategoryKey; match: (dish: Dish) => boolean }[] = [
  { key: "breakfast", match: (d) => d.mealTypes.includes("завтрак") },
  { key: "lunch", match: (d) => d.mealTypes.includes("обед") },
  { key: "dinner", match: (d) => d.mealTypes.includes("ужин") },
  { key: "salads", match: (d) => d.category === "салат" },
  { key: "soups", match: (d) => d.category === "суп" },
  { key: "meat", match: (d) => ["chicken", "beef", "lamb", "mince"].includes(proteinGroupOf(d) ?? "") },
  { key: "fish", match: (d) => proteinGroupOf(d) === "fish" },
  { key: "desserts", match: isDessert },
  { key: "baking", match: (d) => d.category === "выпечка" },
  { key: "quick", match: (d) => d.tags.includes("быстрое") },
];

export function dishesForExploreCategory(dishes: Dish[], key: ExploreCategoryKey): Dish[] {
  const entry = EXPLORE_CATEGORIES.find((c) => c.key === key);
  if (!entry) return [];
  return dishes.filter(entry.match);
}
