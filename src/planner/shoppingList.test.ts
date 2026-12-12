import { describe, expect, it } from "vitest";
import productsData from "../data/products.json";
import type { Product } from "../data/types";
import { buildShoppingList } from "./shoppingList";

const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));

describe("buildShoppingList", () => {
  it("rounds purchases up to whole packages", () => {
    const potato = productsById.get("kartofel")!; // packageAmount = 2000 g
    const demand = new Map([["kartofel", 2500]]); // need 2.5kg
    const list = buildShoppingList(demand, new Map(), productsById);
    const line = list.lines.find((l) => l.productId === "kartofel")!;
    expect(line.packagesToBuy).toBe(2); // ceil(2500/2000) -> 2 packages
    expect(line.costKzt).toBeCloseTo(2 * potato.packageAmount * potato.pricePerBaseUnit, 6);
  });

  it("marks a line as already-home when pantry fully covers the need", () => {
    const demand = new Map([["sol", 50]]);
    const pantryUsed = new Map([["sol", 50]]);
    const list = buildShoppingList(demand, pantryUsed, productsById);
    const line = list.lines.find((l) => l.productId === "sol")!;
    expect(line.alreadyHome).toBe(true);
    expect(line.toBuyBaseAmount).toBe(0);
    expect(line.costKzt).toBe(0);
  });

  it("total always equals the sum of every line's cost", () => {
    const demand = new Map([
      ["kartofel", 3200],
      ["moloko", 1800],
      ["grechka", 900],
    ]);
    const pantryUsed = new Map([["moloko", 400]]);
    const list = buildShoppingList(demand, pantryUsed, productsById);
    const sum = list.lines.reduce((s, l) => s + l.costKzt, 0);
    expect(list.totalKzt).toBeCloseTo(sum, 6);
  });
});
