import type { Dish, MealType, Product } from "../data/types";
import {
  appealScore,
  cookingMethodOf,
  cuisineOf,
  mainStapleOf,
  proteinGroupOf,
  REAL_PROTEIN_GROUPS,
} from "./classification";
import { dishCostForFamily, portionUnits, scaledIngredients } from "./cost";
import { filterEligibleDishes } from "./filters";
import { PantryStock, pantryInitialStock } from "./pantry";
import { buildShoppingList, pantrySavingsKzt } from "./shoppingList";
import type { BatchCookingNote, MealSlot, MenuResult, SurveyAnswers } from "./types";

export { appealScore, cookingMethodOf, cuisineOf, mainStapleOf, proteinGroupOf };

const MEAL_ORDER: MealType[] = ["завтрак", "обед", "полдник", "ужин", "перекус"];

/** Caps how much a single rejection history can drag a dish down — frequently
 * replaced dishes should become unlikely, not impossible (the user can still
 * explicitly "avoid" one if they really never want to see it again). */
const MAX_REJECTION_PENALTY = 2.5;

function rejectionPenaltyFor(dishId: string, rejectionCounts?: Record<string, number>): number {
  const count = rejectionCounts?.[dishId] ?? 0;
  if (count <= 0) return 1;
  return Math.min(MAX_REJECTION_PENALTY, 1 + count * 0.25);
}

function peekMarginalCost(
  dish: Dish,
  units: number,
  pantryStock: PantryStock,
  productsById: Map<string, Product>,
): number {
  let cost = 0;
  for (const ing of scaledIngredients(dish, units)) {
    const product = productsById.get(ing.productId);
    if (!product) continue;
    const available = pantryStock.remainingOf(ing.productId);
    const shortfall = Math.max(0, ing.amount - available);
    cost += shortfall * product.pricePerBaseUnit;
  }
  return cost;
}

function cookEvent(
  dish: Dish,
  units: number,
  pantryStock: PantryStock,
  demand: Map<string, number>,
  pantryUsedMap: Map<string, number>,
  productsById: Map<string, Product>,
): number {
  let cost = 0;
  for (const ing of scaledIngredients(dish, units)) {
    const product = productsById.get(ing.productId);
    if (!product) continue;
    demand.set(ing.productId, (demand.get(ing.productId) ?? 0) + ing.amount);
    const used = pantryStock.take(ing.productId, ing.amount);
    pantryUsedMap.set(ing.productId, (pantryUsedMap.get(ing.productId) ?? 0) + used);
    cost += (ing.amount - used) * product.pricePerBaseUnit;
  }
  return cost;
}

export interface GenerateMenuOptions {
  /** When true, ignore "love"-rated dish preference bias — used to find the objectively cheapest plan. */
  ignoreLoveBias?: boolean;
  /** Seed for deterministic jitter in dish scoring, so re-generating produces a different valid combo. */
  seed?: number;
  /**
   * How many times the user has swapped a given dish *away* via "Заменить
   * блюдо", across past sessions (persisted client-side, not reset per plan).
   * A dish that keeps getting replaced becomes gradually less likely to be
   * picked again, without being permanently banned the way an explicit
   * "avoid" rating is.
   */
  rejectionCounts?: Record<string, number>;
  /** Favorited dish ids — treated like a mild "love" signal if the dish has no explicit rating. */
  favoriteIds?: string[];
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * How many days must pass before the same dish can be used again, and how
 * many times total it may appear across the whole requested period. Both
 * scale with the period length so a 30-day plan doesn't let a handful of
 * cheap dishes resurface every single week (the previous implementation
 * reset its repeat counter every 7 days, which is exactly what caused that).
 */
function varietyBudget(days: number): { minGapDays: number; maxUsesTotal: number } {
  const maxUsesTotal = Math.max(1, Math.ceil(days / 8));
  const minGapDays = Math.max(3, Math.floor(days / (maxUsesTotal + 1)));
  return { minGapDays, maxUsesTotal };
}

export function generateMenu(
  allDishes: Dish[],
  products: Product[],
  answers: SurveyAnswers,
  options: GenerateMenuOptions = {},
): MenuResult {
  const productsById = new Map(products.map((p) => [p.id, p]));
  const eligible = filterEligibleDishes(allDishes, productsById, answers);
  const units = portionUnits(answers);
  const pantryStock = new PantryStock(pantryInitialStock(answers.pantry, productsById));

  const demand = new Map<string, number>();
  const pantryUsedMap = new Map<string, number>();
  const usageCount = new Map<string, number>();
  const lastUsedDay = new Map<string, number>();
  const proteinGroupCount = new Map<string, number>();
  const cuisineCount = new Map<string, number>();
  const methodCount = new Map<string, number>();
  const stapleCount = new Map<string, number>();
  const prefilled = new Map<string, { dish: Dish; cost: number }>();
  const slots: MealSlot[] = [];
  const batchCookingPlan: BatchCookingNote[] = [];

  const { minGapDays, maxUsesTotal } = varietyBudget(answers.days);
  const loveBiasFactor = options.ignoreLoveBias ? 1 : 0.75;
  const okFactor = options.ignoreLoveBias ? 1 : 0.95;
  const rng = mulberry32((options.seed ?? 0) + 1);
  const favoriteIdSet = new Set(options.favoriteIds ?? []);
  let lastMainProteinGroup: string | null = null;
  let lastMainCuisine: string | null = null;
  let lastMainMethod: string | null = null;
  let lastMainStaple: string | null = null;
  let totalMainMealsSoFar = 0;
  let realProteinMealsSoFar = 0;
  let classifiedCuisineMealsSoFar = 0;

  const mealOrder = MEAL_ORDER.filter((mt) => answers.mealTypes.includes(mt));
  const mainSlotsPerDay = mealOrder.filter((mt) => mt === "обед" || mt === "ужин").length;
  const totalMainSlotsPlanned = answers.days * mainSlotsPerDay;

  // How much extra, per main-course slot, we're free to spend above that
  // slot's own cheapest option without blowing the budget. Found by first
  // running the same generator in "cheapest possible" mode (the same thing
  // estimateBudget does) to learn the real floor cost — both overall and for
  // mains specifically — then spreading whatever's left of the budget evenly
  // across the main-course slots. This is what lets a real meat/fish main
  // compete fairly against a bowl of porridge instead of cost alone always
  // winning, while still keeping the total close to what was actually asked for.
  let perSlotUpgradeBudget = 0;
  if (!options.ignoreLoveBias && totalMainSlotsPlanned > 0) {
    const baseline = generateMenu(allDishes, products, answers, { ignoreLoveBias: true });
    const baselineMainCost = baseline.slots
      .filter((s) => !s.isLeftover && (s.mealType === "обед" || s.mealType === "ужин"))
      .reduce((sum, s) => sum + s.costKzt, 0);
    const baselineNonMainCost = Math.max(0, baseline.totalKzt - baselineMainCost);
    const budgetForMains =
      answers.budgetKzt > 0 ? Math.max(baselineMainCost, answers.budgetKzt - baselineNonMainCost) : Infinity;
    const upgradeHeadroom = Number.isFinite(budgetForMains) ? Math.max(0, budgetForMains - baselineMainCost) : 0;
    perSlotUpgradeBudget = Number.isFinite(budgetForMains) ? upgradeHeadroom / totalMainSlotsPlanned : Infinity;
  }

  for (let day = 1; day <= answers.days; day++) {
    for (const mealType of mealOrder) {
      const isMainMeal = mealType === "обед" || mealType === "ужин";
      const slotKey = `${day}|${mealType}`;
      const prefill = prefilled.get(slotKey);

      let mainDish: Dish;
      let mainCost: number;
      let isLeftover: boolean;

      if (prefill) {
        mainDish = prefill.dish;
        mainCost = prefill.cost;
        isLeftover = true;
        lastUsedDay.set(mainDish.id, day);
      } else {
        // обед/ужин must be built around a protein-bearing main (второе/суп), never a
        // standalone side dish — otherwise "dinner" could end up being just a salad.
        const candidates = eligible.filter(
          (d) =>
            d.mealTypes.includes(mealType) &&
            (!isMainMeal || d.category === "второе" || d.category === "суп"),
        );
        if (candidates.length === 0) continue;

        const pickBest = (respectVariety: boolean) => {
          const pool = respectVariety
            ? candidates.filter((d) => {
                const last = lastUsedDay.get(d.id);
                if (last !== undefined && day - last < minGapDays) return false;
                if ((usageCount.get(d.id) ?? 0) >= maxUsesTotal) return false;
                return true;
              })
            : candidates;
          if (pool.length === 0) return null;

          const costOf = new Map<string, number>();
          for (const dish of pool) costOf.set(dish.id, peekMarginalCost(dish, units, pantryStock, productsById));

          // In "find the cheapest possible plan" mode (used by estimateBudget to
          // check affordability, and to calibrate perSlotUpgradeBudget above) we
          // must truly minimize cost, not pace toward a target — otherwise a
          // generous budget could look like it doesn't fit.
          const cheapestInPool = isMainMeal ? Math.min(...costOf.values()) : 0;

          let best: { dish: Dish; score: number } | null = null;
          for (const dish of pool) {
            const cost = costOf.get(dish.id)!;

            let costFit: number;
            if (!options.ignoreLoveBias && isMainMeal && Number.isFinite(perSlotUpgradeBudget)) {
              // Reward landing near this slot's own cheapest-option-plus-upgrade-
              // headroom target; dishes far above *or* far below it both get
              // penalized, so cheap filler no longer automatically wins just for
              // being cheap, while staying anchored to what's actually affordable.
              const target = cheapestInPool + perSlotUpgradeBudget;
              costFit = 1 + Math.abs(cost - target) / (target + 1);
            } else {
              costFit = cost + 1;
            }

            const rating = answers.dishRatings[dish.id];
            // Someone who favorited a dish clearly likes it, even if they never
            // went through the survey's love/ok/avoid rating for it — treat that
            // the same as an implicit "love" unless they've explicitly rated it.
            const effectiveRating = rating ?? (favoriteIdSet.has(dish.id) ? "love" : undefined);
            const loveFactor = effectiveRating === "love" ? loveBiasFactor : effectiveRating === "ok" ? okFactor : 1;
            const personalizationPenalty = options.ignoreLoveBias
              ? 1
              : rejectionPenaltyFor(dish.id, options.rejectionCounts);

            const proteinGroup = isMainMeal ? proteinGroupOf(dish) : null;
            let proteinPenalty = 1;
            if (isMainMeal && proteinGroup) {
              const share =
                totalMainMealsSoFar > 0
                  ? (proteinGroupCount.get(proteinGroup) ?? 0) / totalMainMealsSoFar
                  : 0;
              if (share > 0.4) proteinPenalty *= 1 + (share - 0.4) * 3;
              if (proteinGroup === lastMainProteinGroup) proteinPenalty *= 1.25;

              // Without this, a plain egg/vegetable "второе" and a full meat or
              // fish main look identical to the scorer (same category, similar
              // ingredient count) and cost alone decides — which is exactly how
              // meat/fish mains used to get crowded out on tighter budgets. Pull
              // real-protein mains in while they're under ~half of what's been
              // served so far; once they're well represented, this stops mattering.
              if (REAL_PROTEIN_GROUPS.has(proteinGroup)) {
                const realProteinShare = totalMainMealsSoFar > 0 ? realProteinMealsSoFar / totalMainMealsSoFar : 0;
                if (realProteinShare < 0.5) proteinPenalty *= 0.8;
              }
            }

            // Same idea as the protein-group balance above, but for cuisine,
            // cooking method and the dominant starch/grain — so a week doesn't
            // quietly turn into "everything fried" or "potato with every meal"
            // even when the protein itself is nicely varied. Unclassified
            // cuisine (most of this catalog — see classification.ts) is simply
            // not counted, rather than forced into an artificial bucket.
            let gastronomicPenalty = 1;
            if (isMainMeal) {
              const cuisine = cuisineOf(dish);
              if (cuisine) {
                const share =
                  classifiedCuisineMealsSoFar > 0 ? (cuisineCount.get(cuisine) ?? 0) / classifiedCuisineMealsSoFar : 0;
                if (share > 0.45) gastronomicPenalty *= 1 + (share - 0.45) * 2;
                if (cuisine === lastMainCuisine) gastronomicPenalty *= 1.15;
              }

              const method = cookingMethodOf(dish);
              const methodShare = totalMainMealsSoFar > 0 ? (methodCount.get(method) ?? 0) / totalMainMealsSoFar : 0;
              if (methodShare > 0.45) gastronomicPenalty *= 1 + (methodShare - 0.45) * 2;
              if (method === lastMainMethod) gastronomicPenalty *= 1.15;

              const staple = mainStapleOf(dish);
              if (staple) {
                const stapleShare = totalMainMealsSoFar > 0 ? (stapleCount.get(staple) ?? 0) / totalMainMealsSoFar : 0;
                if (stapleShare > 0.5) gastronomicPenalty *= 1 + (stapleShare - 0.5) * 2;
                if (staple === lastMainStaple) gastronomicPenalty *= 1.1;
              }
            }

            const jitter = 1 + (rng() - 0.5) * 0.3;
            const score =
              (costFit * loveFactor * personalizationPenalty * proteinPenalty * gastronomicPenalty * jitter) /
              appealScore(dish);
            if (!best || score < best.score) best = { dish, score };
          }
          return best?.dish ?? null;
        };

        const chosen = pickBest(true) ?? pickBest(false);
        if (!chosen) continue;

        const canBatch =
          isMainMeal &&
          chosen.batchCookable &&
          chosen.fridgeLifeDays >= 2 &&
          day < answers.days &&
          !prefilled.has(`${day + 1}|${mealType}`);

        if (canBatch) {
          const totalCost = cookEvent(chosen, units * 2, pantryStock, demand, pantryUsedMap, productsById);
          mainCost = totalCost / 2;
          prefilled.set(`${day + 1}|${mealType}`, { dish: chosen, cost: totalCost / 2 });
          batchCookingPlan.push({ day, day2: day + 1, dishId: chosen.id });
          lastUsedDay.set(chosen.id, day + 1);
          usageCount.set(chosen.id, (usageCount.get(chosen.id) ?? 0) + 2);
        } else {
          mainCost = cookEvent(chosen, units, pantryStock, demand, pantryUsedMap, productsById);
          lastUsedDay.set(chosen.id, day);
          usageCount.set(chosen.id, (usageCount.get(chosen.id) ?? 0) + 1);
        }
        mainDish = chosen;
        isLeftover = false;

        if (isMainMeal) {
          const group = proteinGroupOf(chosen);
          if (group) {
            proteinGroupCount.set(group, (proteinGroupCount.get(group) ?? 0) + 1);
            if (REAL_PROTEIN_GROUPS.has(group)) realProteinMealsSoFar += 1;
          }
          const cuisine = cuisineOf(chosen);
          if (cuisine) {
            cuisineCount.set(cuisine, (cuisineCount.get(cuisine) ?? 0) + 1);
            classifiedCuisineMealsSoFar += 1;
          }
          const method = cookingMethodOf(chosen);
          methodCount.set(method, (methodCount.get(method) ?? 0) + 1);
          const staple = mainStapleOf(chosen);
          if (staple) stapleCount.set(staple, (stapleCount.get(staple) ?? 0) + 1);
          totalMainMealsSoFar += 1;
        }
      }

      // Pair a side (гарнир/салат) with a "второе" main so the plate has veg/grain too.
      // Soups and leftovers from a batch-cook are filling enough on their own.
      let sideDish: Dish | undefined;
      let sideCostKzt: number | undefined;
      if (isMainMeal && mainDish.category === "второе") {
        const preferredSideCategory = day % 2 === 0 ? "гарнир" : "салат";
        const sideCandidates = eligible.filter(
          (d) => d.mealTypes.includes(mealType) && (d.category === "гарнир" || d.category === "салат"),
        );
        const pickSide = (respectVariety: boolean) => {
          let best: { dish: Dish; score: number } | null = null;
          for (const dish of sideCandidates) {
            if (respectVariety) {
              const last = lastUsedDay.get(dish.id);
              if (last !== undefined && day - last < minGapDays) continue;
              if ((usageCount.get(dish.id) ?? 0) >= maxUsesTotal) continue;
            }
            const cost = peekMarginalCost(dish, units, pantryStock, productsById);
            const categoryBonus = dish.category === preferredSideCategory ? 0.9 : 1;
            const jitter = 1 + (rng() - 0.5) * 0.3;
            const score = ((cost + 1) * categoryBonus * jitter) / appealScore(dish);
            if (!best || score < best.score) best = { dish, score };
          }
          return best?.dish ?? null;
        };
        const chosenSide = pickSide(true) ?? pickSide(false);
        if (chosenSide) {
          sideCostKzt = cookEvent(chosenSide, units, pantryStock, demand, pantryUsedMap, productsById);
          lastUsedDay.set(chosenSide.id, day);
          usageCount.set(chosenSide.id, (usageCount.get(chosenSide.id) ?? 0) + 1);
          sideDish = chosenSide;
        }
      }

      slots.push({
        day,
        mealType,
        dish: mainDish,
        sideDish,
        sideCostKzt,
        isLeftover,
        costKzt: mainCost + (sideCostKzt ?? 0),
      });
      if (isMainMeal) {
        lastMainProteinGroup = proteinGroupOf(mainDish);
        lastMainCuisine = cuisineOf(mainDish);
        lastMainMethod = cookingMethodOf(mainDish);
        lastMainStaple = mainStapleOf(mainDish);
      }
    }
  }

  const shoppingList = buildShoppingList(demand, pantryUsedMap, productsById);
  const savingsFromPantry = pantrySavingsKzt(pantryUsedMap, productsById);

  const mainMealSlots = slots.filter((s) => !s.isLeftover && (s.mealType === "обед" || s.mealType === "ужин"));
  const averageMainMealCost =
    mainMealSlots.length > 0
      ? mainMealSlots.reduce((s, slot) => s + slot.costKzt, 0) / mainMealSlots.length
      : 0;
  const batchCookingSavingsKzt = batchCookingPlan.length * averageMainMealCost;

  return {
    slots,
    totalKzt: shoppingList.totalKzt,
    shoppingList,
    pantrySavingsKzt: savingsFromPantry,
    batchCookingSavingsKzt,
    batchCookingPlan,
    days: answers.days,
  };
}

export interface ReplacementContext {
  currentDishId: string;
  mealType: MealType;
  /** The role the slot plays — обед/ужин mains must stay "второе"/"суп", matching generateMenu's own rule. */
  isMainMeal: boolean;
  /** Ids of other dishes already present in the menu, so a swap doesn't just duplicate something else on the plan. */
  excludeDishIds?: string[];
  /** Ids already offered as a replacement for this exact slot earlier in the session. */
  recentlyShownIds?: string[];
  /** Same persisted replacement-rejection counts generateMenu uses. */
  rejectionCounts?: Record<string, number>;
  favoriteIds?: string[];
  rng?: () => number;
}

/**
 * Picks a genuinely different replacement from the *whole* eligible pool
 * (not just the cheapest handful) via weighted-random selection, so clicking
 * "replace" repeatedly keeps surfacing new dishes instead of cycling through
 * the same 3-4. Falls back by progressively relaxing the soft exclusions
 * (never the hard allergy/dislike/appliance/category ones) if the pool is
 * too thin to pick from.
 */
export function pickReplacementDish(
  allDishes: Dish[],
  products: Product[],
  answers: SurveyAnswers,
  context: ReplacementContext,
): Dish | null {
  const productsById = new Map(products.map((p) => [p.id, p]));
  const units = portionUnits(answers);
  const rng = context.rng ?? Math.random;

  const basePool = filterEligibleDishes(allDishes, productsById, answers).filter(
    (d) =>
      d.id !== context.currentDishId &&
      d.mealTypes.includes(context.mealType) &&
      (!context.isMainMeal || d.category === "второе" || d.category === "суп"),
  );

  const exclude = new Set(context.excludeDishIds ?? []);
  const recent = new Set(context.recentlyShownIds ?? []);

  let pool = basePool.filter((d) => !exclude.has(d.id) && !recent.has(d.id));
  if (pool.length < 5) pool = basePool.filter((d) => !recent.has(d.id));
  if (pool.length < 3) pool = basePool;
  if (pool.length === 0) return null;

  const currentDish = allDishes.find((d) => d.id === context.currentDishId);
  const currentCuisine = currentDish ? cuisineOf(currentDish) : null;
  const currentMethod = currentDish ? cookingMethodOf(currentDish) : null;
  const favoriteIdSet = new Set(context.favoriteIds ?? []);

  const weighted = pool.map((dish) => {
    const rating = answers.dishRatings[dish.id];
    const effectiveRating = rating ?? (favoriteIdSet.has(dish.id) ? "love" : undefined);
    const loveFactor = effectiveRating === "love" ? 1.4 : effectiveRating === "ok" ? 1.1 : 1;
    const cost = dishCostForFamily(dish, productsById, units);
    const rejectionCount = context.rejectionCounts?.[dish.id] ?? 0;
    const rejectionFactor = rejectionCount > 0 ? 1 / Math.min(MAX_REJECTION_PENALTY, 1 + rejectionCount * 0.25) : 1;
    // Nudge toward an actually different suggestion (e.g. replacing плов with
    // лагман/бефстроганов rather than another плов-ish dish), without hard
    // excluding same-cuisine options — sometimes that's still the best fit.
    const varietyFactor =
      currentCuisine && cuisineOf(dish) === currentCuisine && cookingMethodOf(dish) === currentMethod ? 0.7 : 1;
    const weight = (appealScore(dish) * loveFactor * rejectionFactor * varietyFactor) / Math.sqrt(cost + 50);
    return { dish, weight };
  });

  const totalWeight = weighted.reduce((sum, w) => sum + w.weight, 0);
  let roll = rng() * totalWeight;
  for (const { dish, weight } of weighted) {
    roll -= weight;
    if (roll <= 0) return dish;
  }
  return weighted[weighted.length - 1].dish;
}

export function cumulativeCostByDay(menu: MenuResult): number[] {
  const byDay = new Map<number, number>();
  for (const slot of menu.slots) {
    byDay.set(slot.day, (byDay.get(slot.day) ?? 0) + slot.costKzt);
  }
  const result: number[] = [];
  let running = 0;
  for (let day = 1; day <= menu.days; day++) {
    running += byDay.get(day) ?? 0;
    result.push(running);
  }
  return result;
}

export { dishCostForFamily };
