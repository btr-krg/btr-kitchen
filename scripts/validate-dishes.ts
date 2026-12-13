import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { Appliance, Dish, DishCategory, MealType, DishTag, Product } from "../src/data/types";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

const APPLIANCES: Appliance[] = [
  "плита_газ", "плита_электро", "духовка", "микроволновка", "мультиварка",
  "аэрогриль", "пароварка", "блендер", "миксер", "мясорубка", "тостер",
  "чайник", "сковорода", "кастрюля", "казан",
];

const MEAL_TYPES: MealType[] = ["завтрак", "обед", "полдник", "ужин", "перекус"];

const CATEGORIES: DishCategory[] = [
  "каша", "суп", "второе", "гарнир", "салат", "выпечка", "напиток", "закуска", "десерт",
];

const TAGS: DishTag[] = ["бюджетное", "быстрое", "детское", "постное"];

function run() {
  const products: Product[] = JSON.parse(
    readFileSync(resolve(ROOT, "src/data/products.json"), "utf-8"),
  );
  const productIds = new Set(products.map((p) => p.id));
  const productById = new Map(products.map((p) => [p.id, p]));

  const dishes: Dish[] = JSON.parse(
    readFileSync(resolve(ROOT, "src/data/dishes.json"), "utf-8"),
  );

  const errors: string[] = [];
  const idSet = new Set<string>();
  const nameSet = new Set<string>();

  for (const dish of dishes) {
    const ctx = `[${dish.id ?? "?"}] ${dish.name ?? "?"}`;

    if (!dish.id) errors.push(`${ctx}: missing id`);
    else if (idSet.has(dish.id)) errors.push(`${ctx}: duplicate id`);
    else idSet.add(dish.id);

    if (!dish.name) errors.push(`${ctx}: missing name`);
    else {
      const key = dish.name.trim().toLowerCase();
      if (nameSet.has(key)) errors.push(`${ctx}: duplicate name`);
      else nameSet.add(key);
    }

    if (!dish.mealTypes?.length) errors.push(`${ctx}: no mealTypes`);
    for (const mt of dish.mealTypes ?? []) {
      if (!MEAL_TYPES.includes(mt)) errors.push(`${ctx}: invalid mealType "${mt}"`);
    }

    if (!CATEGORIES.includes(dish.category)) {
      errors.push(`${ctx}: invalid category "${dish.category}"`);
    }

    if (!dish.ingredients?.length) errors.push(`${ctx}: no ingredients`);
    for (const ing of dish.ingredients ?? []) {
      if (!productIds.has(ing.productId)) {
        errors.push(`${ctx}: unknown productId "${ing.productId}"`);
        continue;
      }
      const product = productById.get(ing.productId)!;
      const max = product.baseUnit === "pcs" ? 20 : 3000;
      if (!(ing.amount > 0 && ing.amount <= max)) {
        errors.push(
          `${ctx}: amount ${ing.amount} for "${ing.productId}" out of range (0, ${max}]`,
        );
      }
    }

    if (!Array.isArray(dish.appliances)) errors.push(`${ctx}: appliances must be an array (can be empty)`);
    for (const app of dish.appliances ?? []) {
      if (!APPLIANCES.includes(app)) errors.push(`${ctx}: invalid appliance "${app}"`);
    }
    for (const alt of dish.applianceAlternatives ?? []) {
      for (const app of alt) {
        if (!APPLIANCES.includes(app)) {
          errors.push(`${ctx}: invalid alternative appliance "${app}"`);
        }
      }
    }

    if (!(dish.cookTimeMin > 0 && dish.cookTimeMin <= 300)) {
      errors.push(`${ctx}: suspicious cookTimeMin ${dish.cookTimeMin}`);
    }
    if (!["легко", "средне", "сложно"].includes(dish.difficulty)) {
      errors.push(`${ctx}: invalid difficulty "${dish.difficulty}"`);
    }
    if (!(dish.fridgeLifeDays >= 0 && dish.fridgeLifeDays <= 14)) {
      errors.push(`${ctx}: suspicious fridgeLifeDays ${dish.fridgeLifeDays}`);
    }
    if (typeof dish.batchCookable !== "boolean") {
      errors.push(`${ctx}: batchCookable must be boolean`);
    }
    if (!dish.steps?.length) errors.push(`${ctx}: no steps`);
    if (!dish.tips?.length) errors.push(`${ctx}: no tips`);
    for (const tag of dish.tags ?? []) {
      if (!TAGS.includes(tag)) errors.push(`${ctx}: invalid tag "${tag}"`);
    }
  }

  console.log(`Checked ${dishes.length} dishes, ${products.length} products.`);
  if (errors.length) {
    console.error(`\n${errors.length} problem(s):`);
    for (const e of errors) console.error(" - " + e);
    process.exitCode = 1;
  } else {
    console.log("All good.");
  }
}

run();
