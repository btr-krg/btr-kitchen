import type { Dish, Product } from "../data/types";
import { useLanguage } from "../i18n/LanguageContext";
import { getDishName } from "../i18n/localizeData";
import { formatMoney } from "../lib/format";
import { dishCaloriesPerAdultPortion, dishCostForFamily } from "../planner/cost";
import { DishArt } from "./DishArt";

export interface RecipeCardProps {
  dish: Dish;
  productsById: Map<string, Product>;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onOpen: () => void;
  style?: React.CSSProperties;
  className?: string;
}

export function RecipeCard({ dish, productsById, isFavorite, onToggleFavorite, onOpen, style, className }: RecipeCardProps) {
  const { t, lang } = useLanguage();
  const name = getDishName(dish, lang);
  const costKzt = dishCostForFamily(dish, productsById, 1);
  const kcal = Math.round(dishCaloriesPerAdultPortion(dish, productsById));

  return (
    <div
      className={`card fade-in-up ${className ?? ""}`}
      style={{ padding: 10, cursor: "pointer", ...style }}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <div style={{ position: "relative", aspectRatio: "4 / 3", marginBottom: 10 }}>
        <DishArt category={dish.category} imageUrl={dish.imageUrl} alt={name} />
        <button
          type="button"
          aria-label={isFavorite ? t.recipeCard.removeFavorite : t.recipeCard.addFavorite}
          aria-pressed={isFavorite}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className={isFavorite ? "heart-pop" : ""}
          key={isFavorite ? "fav" : "unfav"}
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            width: 34,
            height: 34,
            borderRadius: "50%",
            border: "none",
            background: "rgba(8,8,13,0.55)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.1rem",
            cursor: "pointer",
          }}
        >
          {isFavorite ? "❤️" : "🤍"}
        </button>
      </div>

      <strong style={{ display: "block", marginBottom: 6, fontSize: "0.98rem" }}>{name}</strong>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        <span className="tag">⏱ {t.recipeCard.minutes(dish.cookTimeMin)}</span>
        <span className="tag">🔥 {t.recipeCard.kcal(kcal)}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span className="muted" style={{ fontSize: "0.76rem" }}>
          {t.recipeCard.ingredients(dish.ingredients.length)}
        </span>
        <strong style={{ color: "var(--accent-light)" }}>{formatMoney(costKzt)}</strong>
      </div>
    </div>
  );
}
