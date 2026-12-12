import type { Allergen, Dish } from "../data/types";
import type { Product } from "../data/types";

// Always-assumed-available staples — a dish needing salt shouldn't be
// penalized just because the user didn't list "salt" as something they have.
const BASE_STOCK_IDS = new Set(["sol", "sahar", "maslo-podsolnechnoe", "spetsii-suhie-nabor"]);

export interface PantryMatchResult {
  dish: Dish;
  matchPercent: number;
  missingProductIds: string[];
}

export interface PantryMatchOptions {
  allergies?: Allergen[];
  requiredTags?: Dish["tags"];
}

/**
 * Honest, deterministic matcher: scores every dish in the base by how much of
 * its ingredient list the user already has at home. This is NOT an AI/LLM —
 * it's the same kind of real filtering the meal planner itself uses, just
 * aimed at a single "what can I cook right now" question instead of a whole
 * budget plan.
 */
export function matchDishesByPantry(
  dishes: Dish[],
  productsById: Map<string, Product>,
  haveProductIds: string[],
  options: PantryMatchOptions = {},
): PantryMatchResult[] {
  const have = new Set(haveProductIds);
  const allergies = new Set(options.allergies ?? []);

  const results: PantryMatchResult[] = [];

  for (const dish of dishes) {
    if (allergies.size > 0) {
      const hasAllergen = dish.ingredients.some((ing) => {
        const product = productsById.get(ing.productId);
        return product?.allergens.some((a) => allergies.has(a));
      });
      if (hasAllergen) continue;
    }
    if (options.requiredTags && options.requiredTags.length > 0) {
      const matchesAllTags = options.requiredTags.every((tag) => dish.tags.includes(tag));
      if (!matchesAllTags) continue;
    }

    const relevant = dish.ingredients.filter((ing) => !BASE_STOCK_IDS.has(ing.productId));
    if (relevant.length === 0) continue;

    const missing = relevant.filter((ing) => !have.has(ing.productId));
    const covered = relevant.length - missing.length;
    const matchPercent = Math.round((covered / relevant.length) * 100);

    results.push({
      dish,
      matchPercent,
      missingProductIds: missing.map((ing) => ing.productId),
    });
  }

  return results.sort((a, b) => b.matchPercent - a.matchPercent || a.missingProductIds.length - b.missingProductIds.length);
}
