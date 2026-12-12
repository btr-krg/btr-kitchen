import { describe, expect, it } from "vitest";
import dishesData from "../data/dishes.json";
import productsData from "../data/products.json";
import type { Dish, Product } from "../data/types";
import { estimateBudget } from "./budget";
import { createEmptySurveyAnswers, type SurveyAnswers } from "./types";

const dishes = dishesData as Dish[];
const products = productsData as Product[];

function baseAnswers(overrides: Partial<SurveyAnswers> = {}): SurveyAnswers {
  return {
    ...createEmptySurveyAnswers(),
    adults: 2,
    days: 14,
    mealTypes: ["завтрак", "обед", "ужин"],
    budgetKzt: 5000,
    ...overrides,
  };
}

describe("estimateBudget", () => {
  it("reports that a tiny budget does not cover the full requested period", () => {
    const answers = baseAnswers({ budgetKzt: 5000, days: 14, adults: 2 });
    const result = estimateBudget(dishes, products, answers);
    expect(result.fits).toBe(false);
    expect(result.affordableDays).toBeLessThan(14);
    expect(result.minCostForRequestedDays).toBeGreaterThan(5000);
  });

  it("affordableDays never exceeds the requested number of days", () => {
    const answers = baseAnswers({ budgetKzt: 1_000_000, days: 7 });
    const result = estimateBudget(dishes, products, answers);
    expect(result.affordableDays).toBeLessThanOrEqual(7);
    expect(result.fits).toBe(true);
  });

  it("a generous budget fits a full 7-day plan for a family", () => {
    const answers = baseAnswers({ budgetKzt: 60000, days: 7, adults: 2, children: [{ ageGroup: "4-10" }] });
    const result = estimateBudget(dishes, products, answers);
    expect(result.fits).toBe(true);
    expect(result.affordableDays).toBe(7);
  });

  it("increasing the budget never decreases the number of affordable days", () => {
    const small = estimateBudget(dishes, products, baseAnswers({ budgetKzt: 8000, days: 14 }));
    const big = estimateBudget(dishes, products, baseAnswers({ budgetKzt: 80000, days: 14 }));
    expect(big.affordableDays).toBeGreaterThanOrEqual(small.affordableDays);
  });

  it("never claims a larger affordableDays than what fits actually pays for (no fits=false + affordableDays=days contradiction)", () => {
    // A tight budget that is just below the real (package-rounded) cost of the full period.
    const result = estimateBudget(dishes, products, baseAnswers({ budgetKzt: 15000, days: 14, adults: 1 }));
    expect(result.fits).toBe(false);
    expect(result.affordableDays).toBeLessThan(14);
  });
});
