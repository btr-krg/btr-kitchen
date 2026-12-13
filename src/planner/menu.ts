import type { Dish, MealType, Product } from "../data/types";
import { dishCostForFamily, portionUnits, scaledIngredients } from "./cost";
import { filterEligibleDishes } from "./filters";
import { PantryStock, pantryInitialStock } from "./pantry";
import { buildShoppingList, pantrySavingsKzt } from "./shoppingList";
import type { BatchCookingNote, MealSlot, MenuResult, SurveyAnswers } from "./types";

const MEAL_ORDER: MealType[] = ["завтрак", "обед", "полдник", "ужин", "перекус"];

const PROTEIN_GROUP_BY_PRODUCT: Record<string, string> = {
  "kuritsa-tushka": "chicken",
  "kuritsa-chasti-okorochka": "chicken",
  "kurinoe-file": "chicken",
  "farsh-kurinyi": "chicken",
  "pechen-kurinaya": "chicken",
  "kurinye-bedra": "chicken",
  "kurinye-goleni": "chicken",
  "kurinye-krylya": "chicken",
  "kurinye-serdechki": "chicken",
  "kurinye-zheludki": "chicken",
  "utka-tushka": "chicken",
  "file-indeiki": "chicken",
  "govyadina-na-kosti": "beef",
  "govyadina-bez-kosti": "beef",
  "govyazhya-pechen": "beef",
  "govyazhii-yazyk": "beef",
  "govyazhee-serdtse": "beef",
  "baranina": "lamb",
  "konina": "lamb",
  "kazy": "lamb",
  "farsh-myasnoi": "mince",
  "farsh-indeiki": "mince",
  "sosiski": "mince",
  "vetchina": "mince",
  "kolbasa-varenaya": "mince",
  "kolbaski-ohotnichi": "mince",
  "grudinka-vareno-kopchenaya": "mince",
  "ryba-rechnaya-lesch-karp-sudak": "fish",
  "mintai-file-zamorozhennoe": "fish",
  "seld-solenaya": "fish",
  "krabovye-palochki": "fish",
  "gorbusha-file-zamorozhennoe": "fish",
  "skumbriya-zamorozhennaya": "fish",
  "hek-tushka-zamorozhennaya": "fish",
  "forel": "fish",
  "gorbusha-konservirovannaya": "fish",
  "saira-konservirovannaya": "fish",
  "sardina-konservirovannaya": "fish",
  "tunets-konservirovannyi": "fish",
  "shproty-konservirovannye": "fish",
  "pechen-treski-konservirovannaya": "fish",
  "kalmary": "fish",
  "yaitsa-1-kategorii": "eggs",
  "chechevitsa": "legume",
  "nut": "legume",
  "fasol-suhaya": "legume",
  "fasol-konservirovannaya": "legume",
  "goroh-suhoi": "legume",
};

export function proteinGroupOf(dish: Dish): string | null {
  for (const ing of dish.ingredients) {
    const group = PROTEIN_GROUP_BY_PRODUCT[ing.productId];
    if (group) return group;
  }
  return null;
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
  /** Seed for small deterministic jitter in dish scoring, so "re-shuffle" produces a different valid combo. */
  seed?: number;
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
  const usageCountByWeek = new Map<string, number>();
  const lastUsedDay = new Map<string, number>();
  const prefilled = new Map<string, { dish: Dish; cost: number }>();
  const slots: MealSlot[] = [];
  const batchCookingPlan: BatchCookingNote[] = [];

  const loveBiasFactor = options.ignoreLoveBias ? 1 : 0.6;
  const okFactor = options.ignoreLoveBias ? 1 : 0.9;
  const rng = mulberry32((options.seed ?? 0) + 1);
  let lastMainProteinGroup: string | null = null;

  const mealOrder = MEAL_ORDER.filter((mt) => answers.mealTypes.includes(mt));

  for (let day = 1; day <= answers.days; day++) {
    const weekIndex = Math.floor((day - 1) / 7);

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
          let best: { dish: Dish; score: number } | null = null;
          for (const dish of candidates) {
            if (respectVariety) {
              if (lastUsedDay.get(dish.id) === day - 1) continue;
              const weekKey = `${dish.id}|${weekIndex}`;
              if ((usageCountByWeek.get(weekKey) ?? 0) >= 2) continue;
            }
            const cost = peekMarginalCost(dish, units, pantryStock, productsById);
            const rating = answers.dishRatings[dish.id];
            const loveFactor = rating === "love" ? loveBiasFactor : rating === "ok" ? okFactor : 1;
            const proteinGroup = isMainMeal ? proteinGroupOf(dish) : null;
            const proteinPenalty =
              isMainMeal && proteinGroup && proteinGroup === lastMainProteinGroup ? 1.2 : 1;
            const jitter = options.seed !== undefined ? 1 + (rng() - 0.5) * 0.3 : 1;
            const score = (cost + 1) * loveFactor * proteinPenalty * jitter;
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
          usageCountByWeek.set(`${chosen.id}|${weekIndex}`, (usageCountByWeek.get(`${chosen.id}|${weekIndex}`) ?? 0) + 2);
        } else {
          mainCost = cookEvent(chosen, units, pantryStock, demand, pantryUsedMap, productsById);
          lastUsedDay.set(chosen.id, day);
          usageCountByWeek.set(`${chosen.id}|${weekIndex}`, (usageCountByWeek.get(`${chosen.id}|${weekIndex}`) ?? 0) + 1);
        }
        mainDish = chosen;
        isLeftover = false;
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
              if (lastUsedDay.get(dish.id) === day - 1) continue;
              const weekKey = `${dish.id}|${weekIndex}`;
              if ((usageCountByWeek.get(weekKey) ?? 0) >= 2) continue;
            }
            const cost = peekMarginalCost(dish, units, pantryStock, productsById);
            const categoryBonus = dish.category === preferredSideCategory ? 0.9 : 1;
            const jitter = options.seed !== undefined ? 1 + (rng() - 0.5) * 0.3 : 1;
            const score = (cost + 1) * categoryBonus * jitter;
            if (!best || score < best.score) best = { dish, score };
          }
          return best?.dish ?? null;
        };
        const chosenSide = pickSide(true) ?? pickSide(false);
        if (chosenSide) {
          sideCostKzt = cookEvent(chosenSide, units, pantryStock, demand, pantryUsedMap, productsById);
          lastUsedDay.set(chosenSide.id, day);
          const weekKey = `${chosenSide.id}|${weekIndex}`;
          usageCountByWeek.set(weekKey, (usageCountByWeek.get(weekKey) ?? 0) + 1);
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

/** Eligible alternatives for a single slot, cheapest first, excluding the current dish. */
export function replacementCandidates(
  currentDishId: string,
  mealType: MealType,
  allDishes: Dish[],
  products: Product[],
  answers: SurveyAnswers,
): Dish[] {
  const productsById = new Map(products.map((p) => [p.id, p]));
  const units = portionUnits(answers);
  const eligible = filterEligibleDishes(allDishes, productsById, answers).filter(
    (d) => d.id !== currentDishId && d.mealTypes.includes(mealType),
  );
  return eligible.sort(
    (a, b) =>
      dishCostForFamily(a, productsById, units) - dishCostForFamily(b, productsById, units),
  );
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
