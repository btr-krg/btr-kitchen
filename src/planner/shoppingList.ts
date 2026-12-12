import type { Product } from "../data/types";
import type { ShoppingList, ShoppingListLine } from "./types";

export function buildShoppingList(
  demand: Map<string, number>,
  pantryUsed: Map<string, number>,
  productsById: Map<string, Product>,
): ShoppingList {
  const lines: ShoppingListLine[] = [];

  for (const [productId, neededBaseAmount] of demand.entries()) {
    const product = productsById.get(productId);
    if (!product) continue;
    const fromPantryBaseAmount = Math.min(pantryUsed.get(productId) ?? 0, neededBaseAmount);
    const toBuyBaseAmount = Math.max(0, neededBaseAmount - fromPantryBaseAmount);
    const packagesToBuy =
      toBuyBaseAmount > 0 ? Math.ceil(toBuyBaseAmount / product.packageAmount) : 0;
    const purchasedBaseAmount = packagesToBuy * product.packageAmount;
    const costKzt = purchasedBaseAmount * product.pricePerBaseUnit;

    lines.push({
      productId,
      neededBaseAmount,
      fromPantryBaseAmount,
      toBuyBaseAmount,
      packagesToBuy,
      costKzt,
      department: product.category,
      alreadyHome: toBuyBaseAmount <= 0,
    });
  }

  lines.sort((a, b) => a.department.localeCompare(b.department) || b.costKzt - a.costKzt);

  const totalKzt = lines.reduce((sum, line) => sum + line.costKzt, 0);
  return { lines, totalKzt };
}

export function pantrySavingsKzt(
  pantryUsed: Map<string, number>,
  productsById: Map<string, Product>,
): number {
  let total = 0;
  for (const [productId, amount] of pantryUsed.entries()) {
    const product = productsById.get(productId);
    if (!product) continue;
    total += amount * product.pricePerBaseUnit;
  }
  return total;
}
