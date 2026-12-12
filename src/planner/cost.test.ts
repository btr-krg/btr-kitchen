import { describe, expect, it } from "vitest";
import productsData from "../data/products.json";
import type { Dish, Product } from "../data/types";
import { dishCostForFamily, portionUnits } from "./cost";

const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));

const sampleDish: Dish = {
  id: "test-dish",
  name: "Тестовое блюдо",
  mealTypes: ["обед"],
  category: "второе",
  ingredients: [
    { productId: "kartofel", amount: 100 },
    { productId: "yaitsa-1-kategorii", amount: 1 },
  ],
  appliances: [],
  cookTimeMin: 10,
  difficulty: "легко",
  fridgeLifeDays: 1,
  batchCookable: false,
  steps: ["шаг"],
  tips: ["совет"],
  tags: [],
};

describe("portionUnits", () => {
  it("counts each adult as 1 unit and applies child coefficients", () => {
    expect(portionUnits({ adults: 2, children: [] })).toBe(2);
    expect(
      portionUnits({ adults: 2, children: [{ ageGroup: "1-3" }, { ageGroup: "11+" }] }),
    ).toBeCloseTo(2 + 0.5 + 0.9, 6);
  });
});

describe("dishCostForFamily", () => {
  it("scales linearly with portion units", () => {
    const costFor1 = dishCostForFamily(sampleDish, productsById, 1);
    const costFor3 = dishCostForFamily(sampleDish, productsById, 3);
    expect(costFor3).toBeCloseTo(costFor1 * 3, 6);
  });

  it("matches a hand-computed price for a known pair of ingredients", () => {
    const potato = productsById.get("kartofel")!;
    const egg = productsById.get("yaitsa-1-kategorii")!;
    const expected = 100 * potato.pricePerBaseUnit + 1 * egg.pricePerBaseUnit;
    expect(dishCostForFamily(sampleDish, productsById, 1)).toBeCloseTo(expected, 6);
  });
});
