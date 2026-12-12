import { useMemo, useState } from "react";
import dishesData from "../data/dishes.json";
import productsData from "../data/products.json";
import type { Dish, Product } from "../data/types";
import { RecipeCard } from "../components/RecipeCard";
import { useFavorites } from "../hooks/useFavorites";
import { useViewHistory } from "../hooks/useViewHistory";
import { useLanguage } from "../i18n/LanguageContext";
import { getDishName, getProductName } from "../i18n/localizeData";
import { EXPLORE_CATEGORIES, type ExploreCategoryKey } from "../lib/exploreCategories";
import { dishCaloriesPerAdultPortion, dishCostForFamily } from "../planner/cost";

const dishes = dishesData as Dish[];
const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));
const dishesById = new Map(dishes.map((d) => [d.id, d]));

const POPULAR_DISH_IDS = [
  "plov-s-kuritsei", "beshbarmak", "lagman-sup", "borsch-klassicheskii", "manty-s-myasom",
  "kurinye-kotlety", "syrniki-klassicheskie", "okroshka-na-kefire", "seledka-pod-shuboi", "kartofelnoe-pyure",
];

export type LibraryTab = "all" | "favorites" | "recent" | "popular";
type PriceBucket = "any" | "budget" | "mid";
type TimeBucket = "any" | "quick" | "medium";
type CalorieBucket = "any" | "low" | "med" | "high";

export interface RecipeLibraryPageProps {
  initialCategory?: ExploreCategoryKey;
  initialQuery?: string;
  initialTab?: LibraryTab;
  onOpenRecipe: (dish: Dish) => void;
  onBack?: () => void;
}

export function RecipeLibraryPage({ initialCategory, initialQuery, initialTab, onOpenRecipe, onBack }: RecipeLibraryPageProps) {
  const { t, lang } = useLanguage();
  const { isFavorite, toggleFavorite, favoriteIds } = useFavorites();
  const { recentIds } = useViewHistory();

  const [tab, setTab] = useState<LibraryTab>(initialTab ?? "all");
  const [query, setQuery] = useState(initialQuery ?? "");
  const [category, setCategory] = useState<ExploreCategoryKey | null>(initialCategory ?? null);
  const [showFilters, setShowFilters] = useState(false);
  const [priceBucket, setPriceBucket] = useState<PriceBucket>("any");
  const [timeBucket, setTimeBucket] = useState<TimeBucket>("any");
  const [calorieBucket, setCalorieBucket] = useState<CalorieBucket>("any");
  const [difficulty, setDifficulty] = useState<Dish["difficulty"] | null>(null);
  const [diet, setDiet] = useState<Dish["tags"][number] | null>(null);

  const baseList = useMemo(() => {
    if (tab === "favorites") return favoriteIds.map((id) => dishesById.get(id)).filter((d): d is Dish => !!d);
    if (tab === "recent") return recentIds.map((id) => dishesById.get(id)).filter((d): d is Dish => !!d);
    if (tab === "popular") return POPULAR_DISH_IDS.map((id) => dishesById.get(id)).filter((d): d is Dish => !!d);
    return dishes;
  }, [tab, favoriteIds, recentIds]);

  const filtered = useMemo(() => {
    let list = baseList;
    if (category) {
      const entry = EXPLORE_CATEGORIES.find((c) => c.key === category);
      if (entry) list = list.filter(entry.match);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((d) => {
        if (getDishName(d, lang).toLowerCase().includes(q)) return true;
        return d.ingredients.some((ing) => {
          const product = productsById.get(ing.productId);
          return product ? getProductName(product, lang).toLowerCase().includes(q) : false;
        });
      });
    }

    if (priceBucket !== "any") {
      list = list.filter((d) => {
        const cost = dishCostForFamily(d, productsById, 1);
        return priceBucket === "budget" ? cost <= 300 : cost > 300 && cost <= 700;
      });
    }
    if (timeBucket !== "any") {
      list = list.filter((d) => (timeBucket === "quick" ? d.cookTimeMin <= 30 : d.cookTimeMin <= 60));
    }
    if (calorieBucket !== "any") {
      list = list.filter((d) => {
        const kcal = dishCaloriesPerAdultPortion(d, productsById);
        if (calorieBucket === "low") return kcal <= 300;
        if (calorieBucket === "med") return kcal > 300 && kcal <= 600;
        return kcal > 600;
      });
    }
    if (difficulty) list = list.filter((d) => d.difficulty === difficulty);
    if (diet) list = list.filter((d) => d.tags.includes(diet));

    return list;
  }, [baseList, category, query, lang, priceBucket, timeBucket, calorieBucket, difficulty, diet]);

  const resetFilters = () => {
    setPriceBucket("any");
    setTimeBucket("any");
    setCalorieBucket("any");
    setDifficulty(null);
    setDiet(null);
    setCategory(null);
  };

  return (
    <main className="container">
      {onBack && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack} style={{ alignSelf: "flex-start", marginBottom: 8 }}>
          ← {t.common.back}
        </button>
      )}
      <h2>{t.recipeLibrary.title}</h2>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          type="search"
          placeholder={t.recipeLibrary.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1 }}
        />
        <button
          type="button"
          className={`btn btn-secondary ${showFilters ? "selected" : ""}`}
          style={{ minHeight: 44, padding: "0 16px" }}
          onClick={() => setShowFilters((v) => !v)}
        >
          🎛️
        </button>
      </div>

      <div className="no-print" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 10, marginBottom: 6 }}>
        {(
          [
            ["all", t.recipeLibrary.all],
            ["favorites", t.recipeLibrary.favorites],
            ["recent", t.recipeLibrary.recent],
            ["popular", t.recipeLibrary.popular],
          ] as [LibraryTab, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={`pill btn-sm ${tab === value ? "selected" : ""}`}
            style={{ flexShrink: 0 }}
            onClick={() => setTab(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 10, marginBottom: 12 }}>
        {EXPLORE_CATEGORIES.map(({ key }) => (
          <button
            key={key}
            type="button"
            className={`pill btn-sm ${category === key ? "selected" : ""}`}
            style={{ flexShrink: 0 }}
            onClick={() => setCategory(category === key ? null : key)}
          >
            {t.exploreCategory[key]}
          </button>
        ))}
      </div>

      {showFilters && (
        <div className="card pop-in" style={{ marginBottom: 14, display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <span className="field-label">{t.recipeLibrary.filterPrice}</span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {(["any", "budget", "mid"] as PriceBucket[]).map((v) => (
                <button key={v} type="button" className={`pill btn-sm ${priceBucket === v ? "selected" : ""}`} onClick={() => setPriceBucket(v)}>
                  {v === "any" ? t.recipeLibrary.all : v === "budget" ? "≤ 300 ₸" : "300–700 ₸"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="field-label">{t.recipeLibrary.filterTime}</span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {(["any", "quick", "medium"] as TimeBucket[]).map((v) => (
                <button key={v} type="button" className={`pill btn-sm ${timeBucket === v ? "selected" : ""}`} onClick={() => setTimeBucket(v)}>
                  {v === "any" ? t.recipeLibrary.all : v === "quick" ? "≤ 30 мин" : "≤ 60 мин"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="field-label">{t.recipeLibrary.filterCalories}</span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {(["any", "low", "med", "high"] as CalorieBucket[]).map((v) => (
                <button key={v} type="button" className={`pill btn-sm ${calorieBucket === v ? "selected" : ""}`} onClick={() => setCalorieBucket(v)}>
                  {v === "any" ? t.recipeLibrary.all : v === "low" ? "≤ 300" : v === "med" ? "300–600" : "600+"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="field-label">{t.recipeLibrary.filterDifficulty}</span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {(["легко", "средне", "сложно"] as Dish["difficulty"][]).map((v) => (
                <button key={v} type="button" className={`pill btn-sm ${difficulty === v ? "selected" : ""}`} onClick={() => setDifficulty(difficulty === v ? null : v)}>
                  {t.difficulty[v]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="field-label">{t.recipeLibrary.filterDiet}</span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {(["постное", "бюджетное", "быстрое", "детское"] as Dish["tags"][number][]).map((v) => (
                <button key={v} type="button" className={`pill btn-sm ${diet === v ? "selected" : ""}`} onClick={() => setDiet(diet === v ? null : v)}>
                  {t.tag[v]}
                </button>
              ))}
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters} style={{ alignSelf: "flex-start" }}>
            {t.recipeLibrary.resetFilters}
          </button>
        </div>
      )}

      <p className="muted">{t.recipeLibrary.resultsCount(filtered.length)}</p>

      {filtered.length === 0 && <p className="muted">{t.recipeLibrary.noResults}</p>}

      <div className="recipe-grid" style={{ paddingBottom: 20 }}>
        {filtered.map((dish) => (
          <RecipeCard
            key={dish.id}
            dish={dish}
            productsById={productsById}
            isFavorite={isFavorite(dish.id)}
            onToggleFavorite={() => toggleFavorite(dish.id)}
            onOpen={() => onOpenRecipe(dish)}
          />
        ))}
      </div>
    </main>
  );
}
