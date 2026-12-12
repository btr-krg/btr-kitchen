import type { Dish, Product } from "../data/types";
import { CHILD_PORTION_COEFFICIENT, type SurveyAnswers } from "./types";

/** Total "adult-equivalent" portions a family needs for a single dish instance. */
export function portionUnits(answers: Pick<SurveyAnswers, "adults" | "children">): number {
  const childUnits = answers.children.reduce(
    (sum, child) => sum + CHILD_PORTION_COEFFICIENT[child.ageGroup],
    0,
  );
  return answers.adults + childUnits;
}

export interface ScaledIngredient {
  productId: string;
  amount: number;
}

export function scaledIngredients(dish: Dish, units: number): ScaledIngredient[] {
  return dish.ingredients.map((ing) => ({
    productId: ing.productId,
    amount: ing.amount * units,
  }));
}

/** Cost to cook one instance of the dish for the whole family, ignoring pantry stock. */
export function dishCostForFamily(
  dish: Dish,
  productsById: Map<string, Product>,
  units: number,
): number {
  return scaledIngredients(dish, units).reduce((sum, ing) => {
    const product = productsById.get(ing.productId);
    if (!product) return sum;
    return sum + ing.amount * product.pricePerBaseUnit;
  }, 0);
}

/** Calories in a single adult portion of the dish (family size does not matter here). */
export function dishCaloriesPerAdultPortion(
  dish: Dish,
  productsById: Map<string, Product>,
): number {
  return dish.ingredients.reduce((sum, ing) => {
    const product = productsById.get(ing.productId);
    if (!product) return sum;
    return sum + ing.amount * product.caloriesPerBaseUnit;
  }, 0);
}

export interface Macros {
  protein: number;
  fat: number;
  carbs: number;
}

/** Protein/fat/carbs (g) in a single adult portion of the dish. */
export function dishMacrosPerAdultPortion(dish: Dish, productsById: Map<string, Product>): Macros {
  return dish.ingredients.reduce(
    (sum, ing) => {
      const product = productsById.get(ing.productId);
      if (!product) return sum;
      return {
        protein: sum.protein + ing.amount * product.proteinPerBaseUnit,
        fat: sum.fat + ing.amount * product.fatPerBaseUnit,
        carbs: sum.carbs + ing.amount * product.carbsPerBaseUnit,
      };
    },
    { protein: 0, fat: 0, carbs: 0 },
  );
}
