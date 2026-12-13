import { useState } from "react";
import type { Dish, MealType, Product } from "../data/types";
import { DishArt } from "../components/DishArt";
import { useLanguage } from "../i18n/LanguageContext";
import { getDishName, getDishSteps, getDishTips, getProductName } from "../i18n/localizeData";
import { formatAmount, formatMoney } from "../lib/format";
import { dishCaloriesPerAdultPortion, dishCostForFamily, dishMacrosPerAdultPortion, scaledIngredients } from "../planner/cost";
import type { MealSlot } from "../planner/types";

export interface RecipeDetailPageProps {
  dish: Dish;
  productsById: Map<string, Product>;
  defaultServings: number;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBack: () => void;
  menuSlots: MealSlot[] | null;
  onAddToMenuSlot: (day: number, mealType: MealType) => void;
  onAddIngredientsToShopping: (ingredients: { productId: string; amount: number }[]) => void;
}

const MEAL_ORDER: MealType[] = ["завтрак", "обед", "полдник", "ужин", "перекус"];

export function RecipeDetailPage({
  dish,
  productsById,
  defaultServings,
  isFavorite,
  onToggleFavorite,
  onBack,
  menuSlots,
  onAddToMenuSlot,
  onAddIngredientsToShopping,
}: RecipeDetailPageProps) {
  const { t, lang } = useLanguage();
  const [servings, setServings] = useState(Math.max(1, Math.round(defaultServings)));
  const [showSlotPicker, setShowSlotPicker] = useState(false);
  const [addedToShopping, setAddedToShopping] = useState(false);

  const name = getDishName(dish, lang);
  const steps = getDishSteps(dish, lang);
  const tips = getDishTips(dish, lang);
  const ingredients = scaledIngredients(dish, servings);
  const costKzt = dishCostForFamily(dish, productsById, servings);
  const kcal = Math.round(dishCaloriesPerAdultPortion(dish, productsById) * servings);
  const macros = dishMacrosPerAdultPortion(dish, productsById);

  const slotsByDay = new Map<number, MealSlot[]>();
  for (const slot of menuSlots ?? []) {
    const arr = slotsByDay.get(slot.day) ?? [];
    arr.push(slot);
    slotsByDay.set(slot.day, arr);
  }

  return (
    <main className="container">
      <button type="button" className="btn btn-ghost btn-sm" onClick={onBack} style={{ alignSelf: "flex-start", marginBottom: 8 }}>
        ← {t.common.back}
      </button>

      <div style={{ aspectRatio: "16 / 10", marginBottom: 14 }}>
        <DishArt category={dish.category} imageUrl={dish.imageUrl} alt={name} />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <h1 style={{ margin: 0 }}>{name}</h1>
        <button
          type="button"
          aria-label={isFavorite ? t.recipeCard.removeFavorite : t.recipeCard.addFavorite}
          className={isFavorite ? "heart-pop" : ""}
          key={isFavorite ? "fav" : "unfav"}
          onClick={onToggleFavorite}
          style={{ background: "none", border: "none", fontSize: "1.6rem", cursor: "pointer", flexShrink: 0 }}
        >
          {isFavorite ? "❤️" : "🤍"}
        </button>
      </div>
      <p className="muted">{t.recipeDetail.description(name)}</p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "4px 0 16px" }}>
        <span className="tag">⏱ {t.recipeCard.minutes(dish.cookTimeMin)}</span>
        <span className="tag">{t.difficulty[dish.difficulty]}</span>
        <span className="tag">🔥 {t.recipeCard.kcal(kcal)}</span>
        <span className="tag">{formatMoney(costKzt)}</span>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="field-label" style={{ margin: 0 }}>
            {t.recipeDetail.servings(servings)}
          </span>
          <div className="stepper">
            <button type="button" onClick={() => setServings((s) => Math.max(1, s - 1))} disabled={servings <= 1}>
              −
            </button>
            <span className="stepper-value">{servings}</span>
            <button type="button" onClick={() => setServings((s) => Math.min(20, s + 1))}>
              +
            </button>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, textAlign: "center" }}>
        <div>
          <strong style={{ display: "block", fontSize: "1.1rem" }}>{Math.round(macros.protein * servings)} г</strong>
          <span className="muted" style={{ fontSize: "0.78rem" }}>{t.nutrition.proteinLabel}</span>
        </div>
        <div>
          <strong style={{ display: "block", fontSize: "1.1rem" }}>{Math.round(macros.fat * servings)} г</strong>
          <span className="muted" style={{ fontSize: "0.78rem" }}>{t.nutrition.fatLabel}</span>
        </div>
        <div>
          <strong style={{ display: "block", fontSize: "1.1rem" }}>{Math.round(macros.carbs * servings)} г</strong>
          <span className="muted" style={{ fontSize: "0.78rem" }}>{t.nutrition.carbsLabel}</span>
        </div>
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
        <div className="card-pastel-purple card" style={{ marginBottom: 20 }}>
          <strong>{t.recipe.tipTitle}</strong>
          <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
            {tips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="no-print" style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
        <button type="button" className="btn btn-primary btn-block" onClick={() => setShowSlotPicker((v) => !v)}>
          {t.recipeDetail.addToMenuBtn}
        </button>
        {showSlotPicker && (
          <div className="card pop-in" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {!menuSlots || menuSlots.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                {t.profile.noAnswersYet}
              </p>
            ) : (
              [...slotsByDay.entries()].map(([day, slots]) => (
                <div key={day}>
                  <span className="muted" style={{ fontSize: "0.8rem" }}>
                    {t.result.day(day)}
                  </span>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                    {slots
                      .slice()
                      .sort((a, b) => MEAL_ORDER.indexOf(a.mealType) - MEAL_ORDER.indexOf(b.mealType))
                      .map((slot) => (
                        <button
                          key={slot.mealType}
                          type="button"
                          className="pill btn-sm"
                          onClick={() => {
                            onAddToMenuSlot(day, slot.mealType);
                            setShowSlotPicker(false);
                          }}
                        >
                          {t.mealType[slot.mealType]}
                        </button>
                      ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        <button
          type="button"
          className="btn btn-secondary btn-block"
          onClick={() => {
            onAddIngredientsToShopping(ingredients);
            setAddedToShopping(true);
            setTimeout(() => setAddedToShopping(false), 2200);
          }}
        >
          {addedToShopping ? `✅ ${t.recipeDetail.addedToShopping}` : t.recipeDetail.addToShoppingBtn}
        </button>
      </div>
    </main>
  );
}
