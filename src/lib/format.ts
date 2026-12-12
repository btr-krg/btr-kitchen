import type { Product } from "../data/types";
import type { Lang } from "../i18n/types";

export function formatMoney(kzt: number): string {
  return `${Math.round(kzt).toLocaleString("ru-RU")} ₸`;
}

const UNIT_LABELS: Record<Lang, { kg: string; g: string; l: string; ml: string; bunch: string; pack: string; pcs: string }> = {
  ru: { kg: "кг", g: "г", l: "л", ml: "мл", bunch: "пучок", pack: "уп.", pcs: "шт" },
  kk: { kg: "кг", g: "г", l: "л", ml: "мл", bunch: "байлам", pack: "қап.", pcs: "дана" },
  en: { kg: "kg", g: "g", l: "L", ml: "ml", bunch: "bunch", pack: "pack", pcs: "pcs" },
};

export function formatAmount(amount: number, product: Product, lang: Lang = "ru"): string {
  const units = UNIT_LABELS[lang];
  if (product.baseUnit === "g") {
    return amount >= 1000
      ? `${(amount / 1000).toFixed(amount % 1000 === 0 ? 0 : 1)} ${units.kg}`
      : `${Math.round(amount)} ${units.g}`;
  }
  if (product.baseUnit === "ml") {
    return amount >= 1000
      ? `${(amount / 1000).toFixed(amount % 1000 === 0 ? 0 : 1)} ${units.l}`
      : `${Math.round(amount)} ${units.ml}`;
  }
  const rounded = Math.round(amount * 10) / 10;
  const unitWord = product.priceUnit === "пучок" ? units.bunch : product.priceUnit === "уп" ? units.pack : units.pcs;
  return `${rounded} ${unitWord}`;
}
