import type { Dish, Product } from "../data/types";
import dishI18n from "../data/translations/dishes.i18n.json";
import productI18n from "../data/translations/products.i18n.json";
import type { DishTranslation, Lang, ProductTranslation } from "./types";

const dishTranslations = dishI18n as Record<string, Record<"kk" | "en", DishTranslation>>;
const productTranslations = productI18n as Record<string, Record<"kk" | "en", ProductTranslation["name"]>>;

export function getProductName(product: Product, lang: Lang): string {
  if (lang === "ru") return product.name;
  return productTranslations[product.id]?.[lang] ?? product.name;
}

export function getDishName(dish: Dish, lang: Lang): string {
  if (lang === "ru") return dish.name;
  return dishTranslations[dish.id]?.[lang]?.name ?? dish.name;
}

export function getDishSteps(dish: Dish, lang: Lang): string[] {
  if (lang === "ru") return dish.steps;
  return dishTranslations[dish.id]?.[lang]?.steps ?? dish.steps;
}

export function getDishTips(dish: Dish, lang: Lang): string[] {
  if (lang === "ru") return dish.tips;
  return dishTranslations[dish.id]?.[lang]?.tips ?? dish.tips;
}
