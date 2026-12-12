import type { Appliance, Dish, Product } from "../data/types";
import type { SurveyAnswers } from "./types";

export function dishAppliancesSatisfied(dish: Dish, available: Appliance[]): boolean {
  const have = new Set(available);
  const primaryOk = dish.appliances.every((a) => have.has(a));
  if (primaryOk) return true;
  for (const alt of dish.applianceAlternatives ?? []) {
    if (alt.every((a) => have.has(a))) return true;
  }
  return false;
}

export function dishHasAllergen(
  dish: Dish,
  productsById: Map<string, Product>,
  allergies: SurveyAnswers["allergies"],
): boolean {
  if (allergies.length === 0) return false;
  const allergySet = new Set(allergies);
  return dish.ingredients.some((ing) => {
    const product = productsById.get(ing.productId);
    return product?.allergens.some((a) => allergySet.has(a)) ?? false;
  });
}

export function dishHasDislikedProduct(dish: Dish, dislikedProductIds: string[]): boolean {
  if (dislikedProductIds.length === 0) return false;
  const disliked = new Set(dislikedProductIds);
  return dish.ingredients.some((ing) => disliked.has(ing.productId));
}

export function dishIsRatedAvoid(dish: Dish, dishRatings: SurveyAnswers["dishRatings"]): boolean {
  return dishRatings[dish.id] === "avoid";
}

/**
 * Hard filter: removes dishes that are unsafe (allergens), unwanted (disliked
 * products / explicitly "avoid"-rated), or impossible to cook with the
 * available kitchen equipment. Nothing here is a soft preference.
 */
export function filterEligibleDishes(
  dishes: Dish[],
  productsById: Map<string, Product>,
  answers: SurveyAnswers,
): Dish[] {
  return dishes.filter((dish) => {
    if (dishHasAllergen(dish, productsById, answers.allergies)) return false;
    if (dishHasDislikedProduct(dish, answers.dislikedProductIds)) return false;
    if (dishIsRatedAvoid(dish, answers.dishRatings)) return false;
    if (!dishAppliancesSatisfied(dish, answers.appliances)) return false;
    if (!dish.mealTypes.some((mt) => answers.mealTypes.includes(mt))) return false;
    return true;
  });
}
