import type { Product } from "../data/types";
import { getProductName } from "../i18n/localizeData";
import type { Strings } from "../i18n/strings";
import type { Lang } from "../i18n/types";
import type { ShoppingList } from "../planner/types";
import { formatAmount, formatMoney } from "./format";

export function buildShoppingListText(
  list: ShoppingList,
  products: Product[],
  lang: Lang,
  t: Strings,
  extraItems: Record<string, number> = {},
): string {
  const productsById = new Map(products.map((p) => [p.id, p]));
  const byDept = new Map<string, typeof list.lines>();
  for (const line of list.lines) {
    const arr = byDept.get(line.department) ?? [];
    arr.push(line);
    byDept.set(line.department, arr);
  }

  const parts: string[] = [t.share.shoppingListHeader, ""];
  for (const [dept, lines] of byDept.entries()) {
    const buyable = lines.filter((l) => !l.alreadyHome);
    if (buyable.length === 0) continue;
    const deptLabel = (t.department as Record<string, string>)[dept] ?? dept;
    parts.push(`${deptLabel}:`);
    for (const line of buyable) {
      const product = productsById.get(line.productId);
      if (!product) continue;
      parts.push(
        `– ${getProductName(product, lang)} — ${formatAmount(line.toBuyBaseAmount, product, lang)} (${formatMoney(line.costKzt)})`,
      );
    }
    parts.push("");
  }

  const extraEntries = Object.entries(extraItems);
  let extraTotal = 0;
  if (extraEntries.length > 0) {
    parts.push(`${t.shoppingList.manualTitle}:`);
    for (const [productId, amount] of extraEntries) {
      const product = productsById.get(productId);
      if (!product) continue;
      const cost = amount * product.pricePerBaseUnit;
      extraTotal += cost;
      parts.push(`– ${getProductName(product, lang)} — ${formatAmount(amount, product, lang)} (${formatMoney(cost)})`);
    }
    parts.push("");
  }

  parts.push(`${t.share.total}: ${formatMoney(list.totalKzt + extraTotal)}`);
  return parts.join("\n");
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      return true;
    } catch {
      return false;
    }
  }
}

export function shareToWhatsApp(text: string): void {
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}
