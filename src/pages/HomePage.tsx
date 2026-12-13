import { useMemo, useState } from "react";
import dishesData from "../data/dishes.json";
import productsData from "../data/products.json";
import type { Dish, Product } from "../data/types";
import { useFavorites } from "../hooks/useFavorites";
import { useLanguage } from "../i18n/LanguageContext";
import { getDishName } from "../i18n/localizeData";
import { EXPLORE_CATEGORIES, dishesForExploreCategory, type ExploreCategoryKey } from "../lib/exploreCategories";
import { RecipeCard } from "../components/RecipeCard";
import { DishArt } from "../components/DishArt";

const dishes = dishesData as Dish[];
const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));
const dishesById = new Map(dishes.map((d) => [d.id, d]));

// Editorial pick (same curated list used in the wizard's quick-survey step) —
// there is no backend/analytics in this app, so "popular" is an honest
// curated set rather than a fabricated view-count.
const POPULAR_DISH_IDS = [
  "plov-s-kuritsei", "beshbarmak", "lagman-sup", "borsch-klassicheskii", "manty-s-myasom",
  "kurinye-kotlety", "syrniki-klassicheskie", "okroshka-na-kefire", "seledka-pod-shuboi", "kartofelnoe-pyure",
];

export interface HomePageProps {
  onOpenRecipe: (dish: Dish) => void;
  onOpenLibrary: (category?: ExploreCategoryKey, query?: string) => void;
  onOpenProfile: () => void;
}

export function HomePage({ onOpenRecipe, onOpenLibrary, onOpenProfile }: HomePageProps) {
  const { t, lang } = useLanguage();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [query, setQuery] = useState("");

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return dishes.filter((d) => getDishName(d, lang).toLowerCase().includes(q)).slice(0, 8);
  }, [query, lang]);

  const popular = POPULAR_DISH_IDS.map((id) => dishesById.get(id)).filter((d): d is Dish => !!d);

  return (
    <main className="container" style={{ gap: 4 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <p className="muted" style={{ margin: 0 }}>
            {t.explore.greeting}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label={t.nav.profile}
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            border: "1px solid var(--border)",
            background: "linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.2rem",
            cursor: "pointer",
          }}
        >
          👤
        </button>
      </div>

      <h1 style={{ marginBottom: 14 }}>{t.explore.title}</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 20, position: "relative" }}>
        <input
          type="search"
          placeholder={t.explore.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onOpenLibrary(undefined, query);
          }}
          style={{ flex: 1 }}
        />
        <button
          type="button"
          className="btn btn-secondary"
          style={{ minHeight: 44, padding: "0 16px" }}
          onClick={() => onOpenLibrary()}
          aria-label={t.explore.filtersBtn}
        >
          🎛️
        </button>

        {searchMatches.length > 0 && (
          <div
            className="card pop-in"
            style={{
              position: "absolute",
              top: "calc(100% + 6px)",
              left: 0,
              right: 0,
              zIndex: 20,
              padding: 8,
              display: "flex",
              flexDirection: "column",
              gap: 4,
              maxHeight: 320,
              overflowY: "auto",
            }}
          >
            {searchMatches.map((d) => (
              <button
                key={d.id}
                type="button"
                className="btn btn-ghost"
                style={{ justifyContent: "flex-start", minHeight: 40 }}
                onClick={() => {
                  setQuery("");
                  onOpenRecipe(d);
                }}
              >
                {getDishName(d, lang)}
              </button>
            ))}
          </div>
        )}
      </div>

      <h3>{t.explore.categoriesTitle}</h3>
      <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 12, marginBottom: 20 }}>
        {EXPLORE_CATEGORIES.map(({ key }) => {
          const count = dishesForExploreCategory(dishes, key).length;
          const sampleDish = dishesForExploreCategory(dishes, key)[0];
          return (
            <button
              key={key}
              type="button"
              className="fade-in-up"
              onClick={() => onOpenLibrary(key)}
              style={{
                flexShrink: 0,
                width: 92,
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
              }}
            >
              <div style={{ width: 64, height: 64 }}>
                {sampleDish && <DishArt category={sampleDish.category} imageUrl={sampleDish.imageUrl} rounded="md" />}
              </div>
              <span style={{ fontSize: "0.78rem", fontWeight: 600, textAlign: "center" }}>
                {t.exploreCategory[key]}
              </span>
              <span className="muted" style={{ fontSize: "0.7rem" }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h3>{t.explore.popularTitle}</h3>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onOpenLibrary()}>
          {t.explore.seeAll}
        </button>
      </div>
      <div className="recipe-grid" style={{ paddingBottom: 20 }}>
        {popular.map((dish) => (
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
