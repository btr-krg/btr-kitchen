import type { MealType, Product } from "../data/types";
import { portionUnits, scaledIngredients } from "./cost";
import { PantryStock, pantryInitialStock } from "./pantry";
import { buildShoppingList, pantrySavingsKzt } from "./shoppingList";
import type { MealSlot, MenuResult, SurveyAnswers } from "./types";

const MEAL_ORDER_INDEX: Record<MealType, number> = {
  завтрак: 0,
  обед: 1,
  полдник: 2,
  ужин: 3,
  перекус: 4,
};

/**
 * Recomputes costs, the shopping list and savings from a (possibly
 * hand-edited) list of slots. A cooking slot is detected as "batch" purely
 * from the data: if the next day has the same meal type and dish, flagged as
 * a leftover, its ingredients are bought once for both days.
 */
export function rebuildFromSlots(
  slots: MealSlot[],
  products: Product[],
  answers: SurveyAnswers,
): Pick<MenuResult, "slots" | "shoppingList" | "totalKzt" | "pantrySavingsKzt" | "batchCookingSavingsKzt"> {
  const productsById = new Map(products.map((p) => [p.id, p]));
  const units = portionUnits(answers);
  const pantryStock = new PantryStock(pantryInitialStock(answers.pantry, productsById));
  const demand = new Map<string, number>();
  const pantryUsedMap = new Map<string, number>();

  const sorted = [...slots].sort(
    (a, b) => a.day - b.day || MEAL_ORDER_INDEX[a.mealType] - MEAL_ORDER_INDEX[b.mealType],
  );
  const updated: MealSlot[] = sorted.map((s) => ({ ...s }));
  const byKey = new Map(updated.map((s) => [`${s.day}|${s.mealType}`, s]));
  const stashedMainCost = new Map<MealSlot, number>();

  for (const slot of updated) {
    let mainCost: number;
    if (slot.isLeftover) {
      // Main ingredients were already bought on the cooking day; its share of
      // that cost was stashed for us while processing that earlier slot.
      mainCost = stashedMainCost.get(slot) ?? Math.max(0, slot.costKzt - (slot.sideCostKzt ?? 0));
    } else {
      const nextSlot = byKey.get(`${slot.day + 1}|${slot.mealType}`);
      const isBatchCook = !!nextSlot && nextSlot.isLeftover && nextSlot.dish.id === slot.dish.id;
      const multiplier = isBatchCook ? 2 : 1;

      let cost = 0;
      for (const ing of scaledIngredients(slot.dish, units * multiplier)) {
        const product = productsById.get(ing.productId);
        if (!product) continue;
        demand.set(ing.productId, (demand.get(ing.productId) ?? 0) + ing.amount);
        const used = pantryStock.take(ing.productId, ing.amount);
        pantryUsedMap.set(ing.productId, (pantryUsedMap.get(ing.productId) ?? 0) + used);
        cost += (ing.amount - used) * product.pricePerBaseUnit;
      }
      mainCost = cost / multiplier;
      if (isBatchCook && nextSlot) stashedMainCost.set(nextSlot, mainCost);
    }

    let sideCost = 0;
    if (slot.sideDish) {
      for (const ing of scaledIngredients(slot.sideDish, units)) {
        const product = productsById.get(ing.productId);
        if (!product) continue;
        demand.set(ing.productId, (demand.get(ing.productId) ?? 0) + ing.amount);
        const used = pantryStock.take(ing.productId, ing.amount);
        pantryUsedMap.set(ing.productId, (pantryUsedMap.get(ing.productId) ?? 0) + used);
        sideCost += (ing.amount - used) * product.pricePerBaseUnit;
      }
    }

    slot.costKzt = mainCost + sideCost;
  }

  const shoppingList = buildShoppingList(demand, pantryUsedMap, productsById);
  const savingsFromPantry = pantrySavingsKzt(pantryUsedMap, productsById);

  const mainMealSlots = updated.filter(
    (s) => !s.isLeftover && (s.mealType === "обед" || s.mealType === "ужин"),
  );
  const averageMainMealCost =
    mainMealSlots.length > 0
      ? mainMealSlots.reduce((s, slot) => s + slot.costKzt, 0) / mainMealSlots.length
      : 0;
  const leftoverCount = updated.filter((s) => s.isLeftover).length;

  return {
    slots: updated,
    shoppingList,
    totalKzt: shoppingList.totalKzt,
    pantrySavingsKzt: savingsFromPantry,
    batchCookingSavingsKzt: leftoverCount * averageMainMealCost,
  };
}
