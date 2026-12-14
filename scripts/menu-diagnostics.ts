import dishesData from "../src/data/dishes.json";
import productsData from "../src/data/products.json";
import { cookingMethodOf, cuisineOf, mainStapleOf } from "../src/planner/classification";
import type { Dish, Product } from "../src/data/types";
import { generateMenu, pickReplacementDish, proteinGroupOf } from "../src/planner/menu";
import { createEmptySurveyAnswers, type SurveyAnswers } from "../src/planner/types";

const dishes = dishesData as Dish[];
const products = productsData as Product[];

function baseAnswers(overrides: Partial<SurveyAnswers> = {}): SurveyAnswers {
  return {
    ...createEmptySurveyAnswers(),
    adults: 2,
    children: [],
    mealTypes: ["завтрак", "обед", "ужин"],
    ...overrides,
  };
}

function summarize(label: string, days: number, budgetKzt: number) {
  const answers = baseAnswers({ days, budgetKzt });
  const menu = generateMenu(dishes, products, answers);

  const mains = menu.slots.filter((s) => (s.mealType === "обед" || s.mealType === "ужин") && !s.isLeftover);
  const uniqueMainIds = new Set(mains.map((s) => s.dish.id));
  const proteinCounts = new Map<string, number>();
  for (const s of mains) {
    const g = proteinGroupOf(s.dish) ?? "other/veg";
    proteinCounts.set(g, (proteinCounts.get(g) ?? 0) + 1);
  }

  // Max consecutive-day repeats of the exact same main dish id (non-leftover-flagged repeats only)
  let maxUsesAnyDish = 0;
  const usesById = new Map<string, number>();
  for (const s of mains) usesById.set(s.dish.id, (usesById.get(s.dish.id) ?? 0) + 1);
  for (const n of usesById.values()) maxUsesAnyDish = Math.max(maxUsesAnyDish, n);

  console.log(`\n=== ${label} (days=${days}, budget=${budgetKzt}₸) ===`);
  console.log(`total cost: ${menu.totalKzt.toFixed(0)}₸ (budget ${budgetKzt}₸, ${((menu.totalKzt / budgetKzt) * 100).toFixed(0)}% of budget)`);
  console.log(`main-course slots: ${mains.length}, unique dishes among them: ${uniqueMainIds.size} (${((uniqueMainIds.size / mains.length) * 100).toFixed(0)}% unique)`);
  console.log(`max times any single dish repeats as a main: ${maxUsesAnyDish}`);
  console.log(`protein-group distribution:`, Object.fromEntries(proteinCounts));

  const cuisineCounts = new Map<string, number>();
  const methodCounts = new Map<string, number>();
  const stapleCounts = new Map<string, number>();
  for (const s of mains) {
    const c = cuisineOf(s.dish) ?? "(не определена)";
    cuisineCounts.set(c, (cuisineCounts.get(c) ?? 0) + 1);
    const m = cookingMethodOf(s.dish);
    methodCounts.set(m, (methodCounts.get(m) ?? 0) + 1);
    const st = mainStapleOf(s.dish) ?? "(нет явной основы)";
    stapleCounts.set(st, (stapleCounts.get(st) ?? 0) + 1);
  }
  console.log(`cuisine distribution:`, Object.fromEntries(cuisineCounts));
  console.log(`cooking-method distribution:`, Object.fromEntries(methodCounts));
  console.log(`staple distribution:`, Object.fromEntries(stapleCounts));

  // Week-over-week overlap for 14/30-day plans: how many main dishes from week N
  // also appear in week N+1 (as a fraction of that week's mains)?
  if (days >= 14) {
    const byWeek = new Map<number, Set<string>>();
    for (const s of mains) {
      const w = Math.floor((s.day - 1) / 7);
      if (!byWeek.has(w)) byWeek.set(w, new Set());
      byWeek.get(w)!.add(s.dish.id);
    }
    const weeks = [...byWeek.keys()].sort((a, b) => a - b);
    for (let i = 1; i < weeks.length; i++) {
      const prev = byWeek.get(weeks[i - 1])!;
      const curr = byWeek.get(weeks[i])!;
      const overlap = [...curr].filter((id) => prev.has(id));
      console.log(
        `  week ${weeks[i - 1] + 1} -> week ${weeks[i] + 1} overlap: ${overlap.length}/${curr.size} dishes repeated`,
      );
    }
  }

  return menu;
}

const t0 = Date.now();
summarize("Economy budget", 7, 15000);
summarize("Mid budget", 7, 30000);
summarize("Generous budget", 7, 60000);
summarize("14-day plan", 14, 55000);
const t1 = Date.now();
console.log(`\n(timing: economy+mid+generous+14day took ${t1 - t0}ms)`);
summarize("30-day plan", 30, 120000);
const t2 = Date.now();
console.log(`(timing: 30-day plan took ${t2 - t1}ms)`);

// --- Replacement diversity test ---
console.log("\n=== Replacement diversity (10x repeated clicks on the same slot) ===");
const answers = baseAnswers({ days: 7, budgetKzt: 30000 });
const menu7 = generateMenu(dishes, products, answers);
const lunchSlot = menu7.slots.find((s) => s.mealType === "обед")!;
console.log(`Starting dish: ${lunchSlot.dish.name}`);
let currentId = lunchSlot.dish.id;
const seen: string[] = [];
let rngState = 42;
const rng = () => {
  rngState = (rngState * 1103515245 + 12345) & 0x7fffffff;
  return rngState / 0x7fffffff;
};
for (let i = 0; i < 10; i++) {
  const pick = pickReplacementDish(dishes, products, answers, {
    currentDishId: currentId,
    mealType: "обед",
    isMainMeal: true,
    excludeDishIds: menu7.slots.filter((s) => s.dish.id !== currentId).map((s) => s.dish.id),
    recentlyShownIds: seen,
    rng,
  });
  if (!pick) {
    console.log(`  click ${i + 1}: no candidate found`);
    break;
  }
  console.log(`  click ${i + 1}: ${pick.name} (category: ${pick.category})`);
  seen.push(pick.id);
  currentId = pick.id;
}
console.log(`Distinct dishes offered across 10 clicks: ${new Set(seen).size}/10`);

// --- Category integrity test ---
console.log("\n=== Category integrity: replace breakfast, lunch, dinner separately ===");
for (const mealType of ["завтрак", "обед", "ужин"] as const) {
  const slot = menu7.slots.find((s) => s.mealType === mealType)!;
  const pick = pickReplacementDish(dishes, products, answers, {
    currentDishId: slot.dish.id,
    mealType,
    isMainMeal: mealType === "обед" || mealType === "ужин",
    rng,
  });
  console.log(`  ${mealType}: "${slot.dish.name}" -> "${pick?.name}" (mealTypes: ${pick?.mealTypes.join(",")})`);
}

// Personalization (rejection fade-out, favorite boost) is verified properly
// in src/planner/menu.variety.test.ts with a controlled 2-dish pool — with
// the real ~380-dish candidate pool, any single dish is too rare an outcome
// to observe reliably over a few hundred trials here.
