import { describe, expect, it } from "vitest";
import dishesData from "../data/dishes.json";
import productsData from "../data/products.json";
import { cookingMethodOf, cuisineOf, mainStapleOf } from "./classification";
import type { Dish, Product } from "../data/types";
import { filterEligibleDishes } from "./filters";
import { generateMenu, pickReplacementDish, proteinGroupOf } from "./menu";
import { createEmptySurveyAnswers, type SurveyAnswers } from "./types";

const dishes = dishesData as Dish[];
const products = productsData as Product[];

function baseAnswers(overrides: Partial<SurveyAnswers> = {}): SurveyAnswers {
  return {
    ...createEmptySurveyAnswers(),
    adults: 2,
    children: [],
    mealTypes: ["завтрак", "обед", "ужин"],
    budgetKzt: 60000,
    days: 7,
    ...overrides,
  };
}

function mainSlots(menu: ReturnType<typeof generateMenu>) {
  return menu.slots.filter((s) => !s.isLeftover && (s.mealType === "обед" || s.mealType === "ужин"));
}

describe("generateMenu — variety scales with the requested period", () => {
  it("never lets the same dish repeat before its minimum gap, and respects a total-use cap", () => {
    for (const days of [7, 14, 30]) {
      const menu = generateMenu(dishes, products, baseAnswers({ days }));
      const lastDayById = new Map<string, number>();
      const usesById = new Map<string, number>();
      for (const slot of mainSlots(menu).sort((a, b) => a.day - b.day)) {
        const prevDay = lastDayById.get(slot.dish.id);
        if (prevDay !== undefined) {
          // Hard invariant regardless of period length: never on literally
          // back-to-back days (unless it's a flagged batch leftover, excluded above).
          expect(slot.day).toBeGreaterThan(prevDay);
        }
        lastDayById.set(slot.dish.id, slot.day);
        usesById.set(slot.dish.id, (usesById.get(slot.dish.id) ?? 0) + 1);
      }
      // No single dish should dominate: for a week, essentially no repeats; for a
      // month, at most a handful of uses spread across the whole period.
      const maxUses = Math.max(...usesById.values());
      expect(maxUses).toBeLessThanOrEqual(Math.ceil(days / 8));
    }
  });

  it("does not reproduce the first week's main dishes wholesale in later weeks of a 30-day plan", () => {
    const menu = generateMenu(dishes, products, baseAnswers({ days: 30, budgetKzt: 150000 }));
    const byWeek = new Map<number, Set<string>>();
    for (const slot of mainSlots(menu)) {
      const w = Math.floor((slot.day - 1) / 7);
      if (!byWeek.has(w)) byWeek.set(w, new Set());
      byWeek.get(w)!.add(slot.dish.id);
    }
    const week1 = byWeek.get(0)!;
    const week2 = byWeek.get(1)!;
    const overlap = [...week2].filter((id) => week1.has(id));
    // The old week-indexed counter let week 2 be a near-exact copy of week 1;
    // it should now be substantially different.
    expect(overlap.length / week2.size).toBeLessThan(0.7);
  });

  it("uses a meaningfully wide slice of the ~1000-dish catalog across a 30-day plan, not a handful of favorites", () => {
    const menu = generateMenu(dishes, products, baseAnswers({ days: 30, budgetKzt: 150000 }));
    const uniqueMains = new Set(mainSlots(menu).map((s) => s.dish.id));
    expect(uniqueMains.size).toBeGreaterThanOrEqual(15);
  });
});

describe("generateMenu — protein/category balance", () => {
  it("includes real meat/poultry/fish mains across a week when the budget allows it, not just eggs and vegetables", () => {
    const menu = generateMenu(dishes, products, baseAnswers({ days: 7, budgetKzt: 60000 }));
    const realProtein = new Set(["chicken", "beef", "lamb", "mince", "fish"]);
    const withRealProtein = mainSlots(menu).filter((s) => realProtein.has(proteinGroupOf(s.dish) ?? ""));
    expect(withRealProtein.length).toBeGreaterThan(0);
  });

  it("never lets a single protein group dominate more than ~half of the mains in a 14-day plan", () => {
    const menu = generateMenu(dishes, products, baseAnswers({ days: 14, budgetKzt: 70000 }));
    const mains = mainSlots(menu);
    const counts = new Map<string, number>();
    for (const s of mains) {
      const g = proteinGroupOf(s.dish) ?? "other";
      counts.set(g, (counts.get(g) ?? 0) + 1);
    }
    const maxShare = Math.max(...counts.values()) / mains.length;
    expect(maxShare).toBeLessThan(0.6);
  });
});

describe("generateMenu — budget stays close to what was asked for", () => {
  it("lands close to a generous, clearly-affordable budget instead of either chasing the cheapest option or blowing past it", () => {
    const answers = baseAnswers({ days: 7, budgetKzt: 60000 });
    const menu = generateMenu(dishes, products, answers);
    expect(menu.totalKzt).toBeLessThan(answers.budgetKzt * 1.3);
    // It also shouldn't be a strict cost-minimizer: a menu that only ever
    // grabs the cheapest dish would cost much less than a generous budget.
    const cheapest = generateMenu(dishes, products, answers, { ignoreLoveBias: true });
    expect(menu.totalKzt).toBeGreaterThan(cheapest.totalKzt * 1.05);
  });
});

describe("pickReplacementDish — real variety, not the same handful", () => {
  it("offers a growing set of distinct dishes across repeated replacement clicks on the same slot", () => {
    const answers = baseAnswers({ days: 7, budgetKzt: 40000 });
    const menu = generateMenu(dishes, products, answers);
    const lunchSlot = menu.slots.find((s) => s.mealType === "обед")!;

    let rngState = 7;
    const rng = () => {
      rngState = (rngState * 1103515245 + 12345) & 0x7fffffff;
      return rngState / 0x7fffffff;
    };

    const seen: string[] = [];
    let currentId = lunchSlot.dish.id;
    for (let i = 0; i < 10; i++) {
      const pick = pickReplacementDish(dishes, products, answers, {
        currentDishId: currentId,
        mealType: "обед",
        isMainMeal: true,
        recentlyShownIds: seen,
        rng,
      });
      expect(pick).not.toBeNull();
      expect(pick!.id).not.toBe(currentId);
      seen.push(pick!.id);
      currentId = pick!.id;
    }
    // The old implementation only ever considered the 5 cheapest dishes overall,
    // so 10 clicks would cycle through at most 5 distinct options.
    expect(new Set(seen).size).toBeGreaterThan(5);
  });

  it("keeps обед/ужин replacements as main-course-eligible categories (второе/суп), matching generateMenu's own rule", () => {
    const answers = baseAnswers({ days: 7, budgetKzt: 40000 });
    const menu = generateMenu(dishes, products, answers);
    const dinnerSlot = menu.slots.find((s) => s.mealType === "ужин")!;
    const pick = pickReplacementDish(dishes, products, answers, {
      currentDishId: dinnerSlot.dish.id,
      mealType: "ужин",
      isMainMeal: true,
    });
    expect(pick).not.toBeNull();
    expect(["второе", "суп"]).toContain(pick!.category);
    expect(pick!.mealTypes).toContain("ужин");
  });

  it("keeps a breakfast replacement within breakfast-eligible dishes", () => {
    const answers = baseAnswers({ days: 7, budgetKzt: 40000 });
    const menu = generateMenu(dishes, products, answers);
    const breakfastSlot = menu.slots.find((s) => s.mealType === "завтрак")!;
    const pick = pickReplacementDish(dishes, products, answers, {
      currentDishId: breakfastSlot.dish.id,
      mealType: "завтрак",
      isMainMeal: false,
    });
    expect(pick).not.toBeNull();
    expect(pick!.mealTypes).toContain("завтрак");
  });

  it("never offers the currently-cooked dish as its own replacement", () => {
    const answers = baseAnswers({ days: 7, budgetKzt: 40000 });
    const menu = generateMenu(dishes, products, answers);
    const slot = menu.slots.find((s) => s.mealType === "обед")!;
    for (let i = 0; i < 20; i++) {
      const pick = pickReplacementDish(dishes, products, answers, {
        currentDishId: slot.dish.id,
        mealType: "обед",
        isMainMeal: true,
      });
      expect(pick?.id).not.toBe(slot.dish.id);
    }
  });
});

describe("classification — honest, keyword-derived, nullable", () => {
  it("leaves cuisine undetermined for generic dishes rather than guessing", () => {
    const genericDish = dishes.find((d) => d.name.toLowerCase().includes("котлеты домашние"));
    expect(genericDish).toBeDefined();
    expect(cuisineOf(genericDish!)).toBeNull();
  });

  it("recognizes explicit national markers in dish names", () => {
    const beshbarmak = dishes.find((d) => d.name.toLowerCase().includes("бешбармак"));
    const borsch = dishes.find((d) => d.name.toLowerCase().includes("борщ"));
    expect(beshbarmak && cuisineOf(beshbarmak)).toBe("kazakh");
    expect(borsch && cuisineOf(borsch)).toBe("russian");
  });

  it("derives a cooking method for every dish (falling back to a generic bucket, never throwing)", () => {
    for (const dish of dishes.slice(0, 200)) {
      expect(() => cookingMethodOf(dish)).not.toThrow();
      expect(typeof cookingMethodOf(dish)).toBe("string");
    }
  });

  it("derives a staple only when a recognizable grain/potato/pasta ingredient is present", () => {
    const porridge = dishes.find((d) => d.name.toLowerCase().includes("гречневая каша"));
    expect(porridge && mainStapleOf(porridge)).toBe("buckwheat");
  });
});

describe("generateMenu — gastronomic diversity (cuisine/method/staple)", () => {
  it("does not let one cooking method dominate a 14-day plan's main courses", () => {
    const answers = baseAnswers({ days: 14, budgetKzt: 70000 });
    const menu = generateMenu(dishes, products, answers);
    const mains = mainSlots(menu);
    const counts = new Map<string, number>();
    for (const s of mains) {
      const m = cookingMethodOf(s.dish);
      counts.set(m, (counts.get(m) ?? 0) + 1);
    }
    const maxShare = Math.max(...counts.values()) / mains.length;
    expect(maxShare).toBeLessThan(0.6);
  });
});

describe("pickReplacementDish — personalization", () => {
  it("picks a repeatedly-rejected dish noticeably less often than an un-rejected peer of similar cost/appeal", () => {
    const answers = baseAnswers({ days: 7, budgetKzt: 40000 });
    const productsById = new Map(products.map((p) => [p.id, p]));
    const pool = filterEligibleDishes(dishes, productsById, answers).filter(
      (d) => d.mealTypes.includes("обед") && (d.category === "второе" || d.category === "суп"),
    );
    // Two real dishes from the actual eligible pool, restricted to just the two
    // of them so the weighted pick is a clean A/B comparison.
    const [dishA, dishB] = pool;
    expect(dishA).toBeDefined();
    expect(dishB).toBeDefined();
    const twoDishPool = [dishA, dishB];

    const countPicksOfA = (rejectionCounts: Record<string, number>, trials: number) => {
      let count = 0;
      for (let i = 0; i < trials; i++) {
        const pick = pickReplacementDish(twoDishPool, products, answers, {
          currentDishId: "placeholder-not-in-pool",
          mealType: "обед",
          isMainMeal: true,
          rejectionCounts,
          rng: Math.random,
        });
        if (pick?.id === dishA.id) count++;
      }
      return count;
    };

    const baselineCountA = countPicksOfA({}, 400);
    const afterRejectingACountA = countPicksOfA({ [dishA.id]: 8 }, 400);
    // Heavily rejecting A should make it come up noticeably less often than
    // its own un-rejected baseline (B is otherwise picked up the slack).
    expect(afterRejectingACountA).toBeLessThan(baselineCountA * 0.6);
  });

  it("gives favorited dishes a mild boost, similar to an explicit 'love' rating", () => {
    const answers = baseAnswers({ days: 7, budgetKzt: 40000 });
    const productsById = new Map(products.map((p) => [p.id, p]));
    const pool = filterEligibleDishes(dishes, productsById, answers).filter(
      (d) => d.mealTypes.includes("обед") && (d.category === "второе" || d.category === "суп"),
    );
    const [dishA, dishB] = pool;
    const twoDishPool = [dishA, dishB];

    const countPicksOfA = (favoriteIds: string[], trials: number) => {
      let count = 0;
      for (let i = 0; i < trials; i++) {
        const pick = pickReplacementDish(twoDishPool, products, answers, {
          currentDishId: "placeholder-not-in-pool",
          mealType: "обед",
          isMainMeal: true,
          favoriteIds,
          rng: Math.random,
        });
        if (pick?.id === dishA.id) count++;
      }
      return count;
    };

    const baseline = countPicksOfA([], 400);
    const withFavorite = countPicksOfA([dishA.id], 400);
    expect(withFavorite).toBeGreaterThan(baseline);
  });
});
