import { useState } from "react";
import dishesData from "../data/dishes.json";
import productsData from "../data/products.json";
import type { Dish, MealType, Product } from "../data/types";
import { RingProgress } from "../components/RingProgress";
import { useFoodDiary } from "../hooks/useFoodDiary";
import { useNutritionTargets } from "../hooks/useNutritionTargets";
import { useLanguage } from "../i18n/LanguageContext";
import { getDishName } from "../i18n/localizeData";
import { dishCaloriesPerAdultPortion, dishMacrosPerAdultPortion } from "../planner/cost";

const dishes = dishesData as Dish[];
const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));
const dishesById = new Map(dishes.map((d) => [d.id, d]));

const MEAL_ORDER: MealType[] = ["завтрак", "обед", "полдник", "ужин", "перекус"];

export interface NutritionPageProps {
  onBack?: () => void;
}

export function NutritionPage({ onBack }: NutritionPageProps) {
  const { t, lang } = useLanguage();
  const { entries, addEntry, removeEntry } = useFoodDiary();
  const { targets, setTargets } = useNutritionTargets();
  const [editingTargets, setEditingTargets] = useState(false);
  const [draftTargets, setDraftTargets] = useState(targets);
  const [searchFor, setSearchFor] = useState<MealType | null>(null);
  const [query, setQuery] = useState("");

  let consumedCalories = 0;
  let consumedProtein = 0;
  let consumedFat = 0;
  let consumedCarbs = 0;
  for (const mealType of MEAL_ORDER) {
    for (const entry of entries[mealType] ?? []) {
      const dish = dishesById.get(entry.dishId);
      if (!dish) continue;
      consumedCalories += dishCaloriesPerAdultPortion(dish, productsById) * entry.servings;
      const m = dishMacrosPerAdultPortion(dish, productsById);
      consumedProtein += m.protein * entry.servings;
      consumedFat += m.fat * entry.servings;
      consumedCarbs += m.carbs * entry.servings;
    }
  }

  const matches =
    searchFor && query.trim().length >= 2
      ? dishes.filter((d) => getDishName(d, lang).toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6)
      : [];

  return (
    <main className="container">
      {onBack && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack} style={{ alignSelf: "flex-start", marginBottom: 8 }}>
          ← {t.common.back}
        </button>
      )}
      <h1>{t.nutrition.title}</h1>
      <p className="muted">{t.nutrition.disclaimer}</p>

      <div className="card" style={{ marginBottom: 16, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <span className="field-label" style={{ margin: 0 }}>
          {t.nutrition.todayTitle}
        </span>
        <RingProgress
          value={consumedCalories}
          max={targets.calories}
          size={140}
          label={`${Math.round(consumedCalories)}`}
          sublabel={`/ ${targets.calories} ${lang === "en" ? "kcal" : "ккал"}`}
        />
        <div style={{ display: "flex", gap: 18 }}>
          {([
            ["protein", consumedProtein, targets.protein, t.nutrition.proteinLabel, "#8ef0a0"],
            ["fat", consumedFat, targets.fat, t.nutrition.fatLabel, "#ffe17d"],
            ["carbs", consumedCarbs, targets.carbs, t.nutrition.carbsLabel, "#ffd0a3"],
          ] as [string, number, number, string, string][]).map(([key, value, max, label, color]) => (
            <div key={key} style={{ textAlign: "center" }}>
              <RingProgress value={value} max={max} size={66} strokeWidth={7} color={color} label={`${Math.round(value)}`} />
              <span className="muted" style={{ fontSize: "0.72rem", display: "block", marginTop: 4 }}>
                {label}
              </span>
            </div>
          ))}
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setDraftTargets(targets); setEditingTargets((v) => !v); }}>
          {t.nutrition.setTargets}
        </button>

        {editingTargets && (
          <div className="pop-in" style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}>
            {(
              [
                ["calories", t.nutrition.targetCaloriesLabel],
                ["protein", t.nutrition.targetProteinLabel],
                ["fat", t.nutrition.targetFatLabel],
                ["carbs", t.nutrition.targetCarbsLabel],
              ] as [keyof typeof draftTargets, string][]
            ).map(([key, label]) => (
              <label key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span className="muted">{label}</span>
                <input
                  type="number"
                  min={0}
                  value={draftTargets[key]}
                  onChange={(e) => setDraftTargets({ ...draftTargets, [key]: Math.max(0, Number(e.target.value) || 0) })}
                  style={{ width: 100 }}
                />
              </label>
            ))}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setTargets(draftTargets);
                setEditingTargets(false);
              }}
            >
              {t.nutrition.saveTargets}
            </button>
          </div>
        )}
      </div>

      <h3>{t.nutrition.diaryTitle}</h3>
      {MEAL_ORDER.map((mealType) => {
        const list = entries[mealType] ?? [];
        return (
          <div key={mealType} className="card" style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <strong>{t.mealType[mealType]}</strong>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setSearchFor(searchFor === mealType ? null : mealType);
                  setQuery("");
                }}
              >
                + {t.nutrition.addFromRecipe}
              </button>
            </div>

            {list.length === 0 && searchFor !== mealType && <p className="muted" style={{ margin: 0 }}>{t.nutrition.emptyMeal}</p>}

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {list.map((entry) => {
                const dish = dishesById.get(entry.dishId);
                if (!dish) return null;
                return (
                  <div key={entry.id} className="fade-in-up" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>
                      {getDishName(dish, lang)}
                      {entry.servings > 1 ? ` ×${entry.servings}` : ""}
                    </span>
                    <button type="button" className="btn btn-ghost btn-sm" aria-label={t.nutrition.removeEntry} onClick={() => removeEntry(mealType, entry.id)}>
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>

            {searchFor === mealType && (
              <div className="pop-in" style={{ marginTop: 10 }}>
                <input type="search" placeholder={t.recipeLibrary.searchPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)} />
                {matches.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                    {matches.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        className="pill btn-sm"
                        onClick={() => {
                          addEntry(mealType, d.id, 1);
                          setSearchFor(null);
                          setQuery("");
                        }}
                      >
                        + {getDishName(d, lang)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </main>
  );
}
