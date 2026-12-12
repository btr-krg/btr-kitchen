import { useEffect } from "react";
import type { Dish, Product } from "../data/types";
import { useLanguage } from "../i18n/LanguageContext";
import { getDishName, getDishSteps, getDishTips, getProductName } from "../i18n/localizeData";
import { formatAmount, formatMoney } from "../lib/format";
import { scaledIngredients } from "../planner/cost";

export interface RecipeModalProps {
  dish: Dish;
  units: number;
  costKzt: number;
  productsById: Map<string, Product>;
  onClose: () => void;
}

export function RecipeModal({ dish, units, costKzt, productsById, onClose }: RecipeModalProps) {
  const { t, lang } = useLanguage();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const ingredients = scaledIngredients(dish, units);
  const name = getDishName(dish, lang);
  const steps = getDishSteps(dish, lang);
  const tips = getDishTips(dish, lang);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={name}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(44,32,22,0.5)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        zIndex: 50,
      }}
    >
      <div
        className="card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "var(--max-width)",
          maxHeight: "88vh",
          overflowY: "auto",
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          margin: 0,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
          <h2 style={{ margin: 0 }}>{name}</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="✕">
            ✕
          </button>
        </div>
        <div style={{ display: "flex", gap: 14, margin: "8px 0 16px", flexWrap: "wrap" }}>
          <span className="tag">⏱ {dish.cookTimeMin} {t.common.minutesShort}</span>
          <span className="tag">{t.difficulty[dish.difficulty]}</span>
          <span className="tag">
            {formatMoney(costKzt)} {t.recipe.forYourFamily}
          </span>
        </div>

        <h3>{t.recipe.ingredientsTitle}</h3>
        <ul style={{ paddingLeft: 18, margin: "0 0 16px" }}>
          {ingredients.map((ing) => {
            const product = productsById.get(ing.productId);
            if (!product) return null;
            return (
              <li key={ing.productId} style={{ marginBottom: 4 }}>
                {getProductName(product, lang)} — {formatAmount(ing.amount, product, lang)}
              </li>
            );
          })}
        </ul>

        <h3>{t.recipe.stepsTitle}</h3>
        <ol style={{ paddingLeft: 18, margin: "0 0 16px" }}>
          {steps.map((step, i) => (
            <li key={i} style={{ marginBottom: 6 }}>
              {step}
            </li>
          ))}
        </ol>

        {tips.length > 0 && (
          <div style={{ background: "var(--accent-soft)", borderRadius: 12, padding: 12 }}>
            <strong>{t.recipe.tipTitle}</strong>
            <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
              {tips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
