import { describe, expect, it } from "vitest";
import dishesData from "../data/dishes.json";
import productsData from "../data/products.json";
import type { Dish, Product } from "../data/types";
import { filterEligibleDishes } from "./filters";
import { generateMenu } from "./menu";
import { createEmptySurveyAnswers, type SurveyAnswers } from "./types";

const dishes = dishesData as Dish[];
const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));

function baseAnswers(overrides: Partial<SurveyAnswers> = {}): SurveyAnswers {
  return {
    ...createEmptySurveyAnswers(),
    adults: 2,
    children: [],
    days: 7,
    mealTypes: ["завтрак", "обед", "ужин"],
    budgetKzt: 100000,
    ...overrides,
  };
}

describe("filterEligibleDishes — allergens", () => {
  it("never keeps a dish containing an allergen the family must avoid", () => {
    const answers = baseAnswers({ allergies: ["lactose", "gluten"] });
    const eligible = filterEligibleDishes(dishes, productsById, answers);

    for (const dish of eligible) {
      for (const ing of dish.ingredients) {
        const product = productsById.get(ing.productId)!;
        expect(product.allergens).not.toContain("lactose");
        expect(product.allergens).not.toContain("gluten");
      }
    }
    // sanity: the filter actually removed something (milk/flour dishes are common)
    expect(eligible.length).toBeLessThan(dishes.length);
  });

  it("removes every dish once an allergen is added, even deep into a full generated menu", () => {
    const answers = baseAnswers({ allergies: ["eggs"], days: 14 });
    const menu = generateMenu(dishes, products, answers);
    for (const slot of menu.slots) {
      for (const ing of slot.dish.ingredients) {
        const product = productsById.get(ing.productId)!;
        expect(product.allergens).not.toContain("eggs");
      }
    }
  });
});

describe("filterEligibleDishes — appliances", () => {
  it("only keeps dishes that can be cooked with the selected equipment (or an alternative)", () => {
    const answers = baseAnswers({ appliances: ["плита_электро", "кастрюля", "сковорода", "микроволновка"] });
    const eligible = filterEligibleDishes(dishes, productsById, answers);

    const available = new Set(answers.appliances);
    for (const dish of eligible) {
      const primaryOk = dish.appliances.every((a) => available.has(a));
      const altOk = (dish.applianceAlternatives ?? []).some((alt) => alt.every((a) => available.has(a)));
      expect(primaryOk || altOk).toBe(true);
    }
  });

  it("drops dishes that need a gas stove, duhovka or kazan when only a microwave and kettle are available", () => {
    const answers = baseAnswers({ appliances: ["микроволновка", "чайник"] });
    const eligible = filterEligibleDishes(dishes, productsById, answers);
    const plov = eligible.find((d) => d.id === "plov-s-govyadinoi");
    expect(plov).toBeUndefined();
  });
});

describe("generateMenu — pantry", () => {
  it("subtracts pantry stock from the shopping list instead of double-buying it", () => {
    const withoutPantry = generateMenu(dishes, products, baseAnswers({ days: 7 }));
    const potatoLine = withoutPantry.shoppingList.lines.find((l) => l.productId === "kartofel");
    expect(potatoLine).toBeDefined();

    const withPantry = generateMenu(
      dishes,
      products,
      baseAnswers({ days: 7, pantry: { kartofel: "full" } }),
    );
    const potatoLineWithPantry = withPantry.shoppingList.lines.find((l) => l.productId === "kartofel");

    // Either the line disappears (fully covered) or needs strictly less than without pantry.
    const toBuyWithout = potatoLine!.toBuyBaseAmount;
    const toBuyWith = potatoLineWithPantry?.toBuyBaseAmount ?? 0;
    expect(toBuyWith).toBeLessThan(toBuyWithout);
    expect(withPantry.pantrySavingsKzt).toBeGreaterThan(0);
  });

  it("never lets pantry stock make a line go negative", () => {
    const answers = baseAnswers({ days: 3, pantry: { sol: "full", sahar: "full", moloko: "full" } });
    const menu = generateMenu(dishes, products, answers);
    for (const line of menu.shoppingList.lines) {
      expect(line.toBuyBaseAmount).toBeGreaterThanOrEqual(0);
      expect(line.costKzt).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("generateMenu / shoppingList — totals", () => {
  it("total cost always equals the sum of the shopping list lines", () => {
    const answers = baseAnswers({ days: 10, mealTypes: ["завтрак", "обед", "полдник", "ужин", "перекус"] });
    const menu = generateMenu(dishes, products, answers);
    const sumOfLines = menu.shoppingList.lines.reduce((s, l) => s + l.costKzt, 0);
    expect(menu.totalKzt).toBeCloseTo(sumOfLines, 6);
    expect(menu.totalKzt).toBeCloseTo(menu.shoppingList.totalKzt, 6);
  });

  it("produces at least one slot per requested day and meal type (when dishes exist for it)", () => {
    const answers = baseAnswers({ days: 5, mealTypes: ["завтрак", "обед", "ужин"] });
    const menu = generateMenu(dishes, products, answers);
    expect(menu.slots.length).toBe(5 * 3);
  });
});

describe("generateMenu — variety", () => {
  it("does not repeat the same freshly-cooked dish on consecutive days for the same meal slot, unless it's a batch leftover", () => {
    const answers = baseAnswers({ days: 14 });
    const menu = generateMenu(dishes, products, answers);

    const byMealType = new Map<string, typeof menu.slots>();
    for (const slot of menu.slots) {
      const arr = byMealType.get(slot.mealType) ?? [];
      arr.push(slot);
      byMealType.set(slot.mealType, arr);
    }
    for (const slotsOfMeal of byMealType.values()) {
      slotsOfMeal.sort((a, b) => a.day - b.day);
      for (let i = 1; i < slotsOfMeal.length; i++) {
        const prev = slotsOfMeal[i - 1];
        const curr = slotsOfMeal[i];
        if (curr.day === prev.day + 1 && curr.dish.id === prev.dish.id) {
          expect(curr.isLeftover).toBe(true);
        }
      }
    }
  });
});

describe("generateMenu — child portions", () => {
  it("scales ingredient needs up when children are added to the family", () => {
    const adultsOnly = generateMenu(dishes, products, baseAnswers({ adults: 2, children: [], days: 5 }));
    const withChild = generateMenu(
      dishes,
      products,
      baseAnswers({ adults: 2, children: [{ ageGroup: "11+" }], days: 5 }),
    );
    const sumNeeded = (lines: typeof adultsOnly.shoppingList.lines) =>
      lines.reduce((s, l) => s + l.neededBaseAmount, 0);
    expect(sumNeeded(withChild.shoppingList.lines)).toBeGreaterThan(sumNeeded(adultsOnly.shoppingList.lines));
    expect(withChild.totalKzt).toBeGreaterThanOrEqual(adultsOnly.totalKzt);
  });
});
