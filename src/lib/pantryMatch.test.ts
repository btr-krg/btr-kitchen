import { describe, expect, it } from "vitest";
import dishesData from "../data/dishes.json";
import productsData from "../data/products.json";
import type { Dish, Product } from "../data/types";
import { matchDishesByPantry } from "./pantryMatch";

const dishes = dishesData as Dish[];
const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));

describe("matchDishesByPantry", () => {
  it("gives 100% to a dish whose every non-staple ingredient is in the pantry", () => {
    const grechka = dishes.find((d) => d.id === "grechka-otvarnaya")!;
    const haveIds = grechka.ingredients.map((i) => i.productId);
    const results = matchDishesByPantry(dishes, productsById, haveIds);
    const match = results.find((r) => r.dish.id === grechka.id);
    expect(match?.matchPercent).toBe(100);
    expect(match?.missingProductIds).toHaveLength(0);
  });

  it("never returns a dish containing an excluded allergen", () => {
    const results = matchDishesByPantry(dishes, productsById, [], { allergies: ["gluten"] });
    for (const r of results) {
      for (const ing of r.dish.ingredients) {
        const product = productsById.get(ing.productId)!;
        expect(product.allergens).not.toContain("gluten");
      }
    }
  });

  it("sorts highest match percent first", () => {
    const results = matchDishesByPantry(dishes, productsById, ["kartofel", "luk", "morkov"]);
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].matchPercent).toBeGreaterThanOrEqual(results[i].matchPercent);
    }
  });

  it("does not treat base-stock staples as missing", () => {
    const soup = dishes.find((d) => d.ingredients.some((i) => i.productId === "sol"))!;
    const haveIds = soup.ingredients.filter((i) => i.productId !== "sol").map((i) => i.productId);
    const results = matchDishesByPantry(dishes, productsById, haveIds);
    const match = results.find((r) => r.dish.id === soup.id);
    expect(match?.missingProductIds).not.toContain("sol");
  });
});
