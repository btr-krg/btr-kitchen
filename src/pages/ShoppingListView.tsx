import { useState } from "react";
import type { Product } from "../data/types";
import { useLanguage } from "../i18n/LanguageContext";
import { getProductName } from "../i18n/localizeData";
import { formatAmount, formatMoney } from "../lib/format";
import type { ShoppingList } from "../planner/types";

export interface ShoppingListViewProps {
  list: ShoppingList;
  productsById: Map<string, Product>;
  bought: Set<string>;
  onToggleBought: (productId: string) => void;
  extraItems: Record<string, number>;
  onAddExtra: (productId: string, amount: number) => void;
  onSetExtraAmount: (productId: string, amount: number) => void;
  onRemoveExtra: (productId: string) => void;
}

export function ShoppingListView({
  list,
  productsById,
  bought,
  onToggleBought,
  extraItems,
  onAddExtra,
  onSetExtraAmount,
  onRemoveExtra,
}: ShoppingListViewProps) {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState("");

  const byDept = new Map<string, typeof list.lines>();
  for (const line of list.lines) {
    const arr = byDept.get(line.department) ?? [];
    arr.push(line);
    byDept.set(line.department, arr);
  }

  const extraEntries = Object.entries(extraItems);
  const extraTotal = extraEntries.reduce((sum, [id, amount]) => {
    const product = productsById.get(id);
    return product ? sum + amount * product.pricePerBaseUnit : sum;
  }, 0);

  const allProducts = [...productsById.values()];
  const searchMatches =
    query.trim().length >= 2
      ? allProducts.filter((p) => getProductName(p, lang).toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6)
      : [];

  return (
    <div>
      {[...byDept.entries()].map(([dept, lines]) => {
        const deptTotal = lines.reduce((s, l) => s + l.costKzt, 0);
        const deptLabel = (t.department as Record<string, string>)[dept] ?? dept;
        return (
          <div key={dept} className="card fade-in-up" style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <h3 style={{ margin: 0 }}>{deptLabel}</h3>
              <span className="muted">{formatMoney(deptTotal)}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {lines.map((line) => {
                const product = productsById.get(line.productId);
                if (!product) return null;
                const isBought = bought.has(line.productId);
                return (
                  <label
                    key={line.productId}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      opacity: isBought ? 0.5 : 1,
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isBought}
                      onChange={() => onToggleBought(line.productId)}
                      className={isBought ? "check-pop" : ""}
                      style={{ width: 20, height: 20, flexShrink: 0 }}
                    />
                    <span style={{ flex: 1 }}>
                      <span style={{ textDecoration: isBought ? "line-through" : "none" }}>
                        {getProductName(product, lang)}
                      </span>
                      {line.alreadyHome ? (
                        <span className="tag" style={{ marginLeft: 8 }}>
                          {t.shoppingList.alreadyHome}
                        </span>
                      ) : (
                        <span className="muted" style={{ display: "block", fontSize: "0.82rem" }}>
                          {t.shoppingList.packagesOf(line.packagesToBuy, formatAmount(product.packageAmount, product, lang))}
                        </span>
                      )}
                    </span>
                    <span style={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                      {line.alreadyHome ? formatMoney(0) : formatMoney(line.costKzt)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="card fade-in-up" style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <h3 style={{ margin: 0 }}>{t.shoppingList.manualTitle}</h3>
          {extraEntries.length > 0 && <span className="muted">{formatMoney(extraTotal)}</span>}
        </div>

        {extraEntries.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
            {extraEntries.map(([id, amount]) => {
              const product = productsById.get(id);
              if (!product) return null;
              const isBought = bought.has(id);
              return (
                <div key={id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, opacity: isBought ? 0.5 : 1, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={isBought}
                      onChange={() => onToggleBought(id)}
                      style={{ width: 20, height: 20, flexShrink: 0 }}
                    />
                    <span style={{ textDecoration: isBought ? "line-through" : "none" }}>{getProductName(product, lang)}</span>
                  </label>
                  <div className="stepper">
                    <button type="button" onClick={() => onSetExtraAmount(id, Math.max(0, amount - product.packageAmount))}>
                      −
                    </button>
                    <span className="stepper-value" style={{ fontSize: "0.78rem" }}>
                      {formatAmount(amount, product, lang)}
                    </span>
                    <button type="button" onClick={() => onSetExtraAmount(id, amount + product.packageAmount)}>
                      +
                    </button>
                  </div>
                  <button type="button" className="btn btn-ghost btn-sm" aria-label={t.shoppingList.removeBtn} onClick={() => onRemoveExtra(id)}>
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <input
          type="search"
          placeholder={t.shoppingList.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {searchMatches.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            {searchMatches.map((p) => (
              <button
                key={p.id}
                type="button"
                className="pill btn-sm"
                onClick={() => {
                  onAddExtra(p.id, p.packageAmount);
                  setQuery("");
                }}
              >
                {t.shoppingList.addProductBtn} {getProductName(p, lang)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span className="muted">{t.shoppingList.menuTotal}</span>
          <span className="muted">{formatMoney(list.totalKzt)}</span>
        </div>
        {extraEntries.length > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span className="muted">{t.shoppingList.manualTotal}</span>
            <span className="muted">{formatMoney(extraTotal)}</span>
          </div>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "1.1rem", marginTop: 4 }}>
          <span>{t.shoppingList.grandTotal}</span>
          <span>{formatMoney(list.totalKzt + extraTotal)}</span>
        </div>
      </div>
      <p className="muted" style={{ marginTop: 10 }}>
        {t.shoppingList.roundingNote}
      </p>
    </div>
  );
}
