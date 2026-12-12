import type { Product } from "../data/types";
import { PANTRY_LEVEL_FRACTION, type SurveyAnswers } from "./types";

export function pantryInitialStock(
  pantry: SurveyAnswers["pantry"],
  productsById: Map<string, Product>,
): Map<string, number> {
  const stock = new Map<string, number>();
  for (const [productId, level] of Object.entries(pantry)) {
    const product = productsById.get(productId);
    if (!product) continue;
    stock.set(productId, product.packageAmount * PANTRY_LEVEL_FRACTION[level]);
  }
  return stock;
}

/**
 * Tracks pantry stock as it gets consumed while the menu is assembled, so
 * ingredients already at home are used first and only the shortfall is
 * ever added to the shopping list.
 */
export class PantryStock {
  private remaining: Map<string, number>;

  constructor(initial: Map<string, number>) {
    this.remaining = new Map(initial);
  }

  /** Consumes up to `amount` from pantry stock; returns how much was actually available. */
  take(productId: string, amount: number): number {
    const available = this.remaining.get(productId) ?? 0;
    const used = Math.min(available, amount);
    if (used > 0) this.remaining.set(productId, available - used);
    return used;
  }

  remainingOf(productId: string): number {
    return this.remaining.get(productId) ?? 0;
  }
}
