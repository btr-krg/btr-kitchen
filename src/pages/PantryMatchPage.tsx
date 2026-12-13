import { useMemo, useState } from "react";
import dishesData from "../data/dishes.json";
import productsData from "../data/products.json";
import type { Allergen, Dish, DishTag, Product } from "../data/types";
import { useLanguage } from "../i18n/LanguageContext";
import { getDishName, getProductName } from "../i18n/localizeData";
import { matchDishesByPantry } from "../lib/pantryMatch";
import { DishArt } from "../components/DishArt";

const dishes = dishesData as Dish[];
const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));

const QUICK_ADD = ["moloko", "yaitsa-1-kategorii", "luk", "kartofel", "kuritsa-chasti-okorochka", "ris", "morkov", "kapusta-belokochannaya"];

const RESTRICTION_TAGS: DishTag[] = ["постное", "быстрое", "бюджетное", "детское"];
const ALLERGENS: Allergen[] = ["gluten", "lactose", "eggs", "fish", "nuts", "honey", "soy"];

export interface PantryMatchPageProps {
  onOpenRecipe: (dish: Dish) => void;
}

export function PantryMatchPage({ onOpenRecipe }: PantryMatchPageProps) {
  const { t, lang } = useLanguage();
  const [have, setHave] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [allergies, setAllergies] = useState<Allergen[]>([]);
  const [tags, setTags] = useState<DishTag[]>([]);
  const [ran, setRan] = useState(false);

  const add = (id: string) => setHave((h) => (h.includes(id) ? h : [...h, id]));
  const remove = (id: string) => setHave((h) => h.filter((x) => x !== id));
  const toggleAllergen = (a: Allergen) =>
    setAllergies((list) => (list.includes(a) ? list.filter((x) => x !== a) : [...list, a]));
  const toggleTag = (tag: DishTag) => setTags((list) => (list.includes(tag) ? list.filter((x) => x !== tag) : [...list, tag]));

  const matches =
    query.trim().length >= 2
      ? products.filter((p) => getProductName(p, lang).toLowerCase().includes(query.trim().toLowerCase()) && !have.includes(p.id)).slice(0, 6)
      : [];

  const results = useMemo(() => {
    if (!ran) return [];
    return matchDishesByPantry(dishes, productsById, have, { allergies, requiredTags: tags }).filter(
      (r) => r.matchPercent >= 40,
    );
  }, [ran, have, allergies, tags]);

  return (
    <main className="container">
      <h1>{t.pantryMatch.title}</h1>
      <p>{t.pantryMatch.subtitle}</p>

      <div className="card" style={{ marginBottom: 14 }}>
        <span className="field-label">{t.pantryMatch.quickAddTitle}</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          {QUICK_ADD.filter((id) => !have.includes(id)).map((id) => (
            <button key={id} type="button" className="pill btn-sm" onClick={() => add(id)}>
              + {getProductName(productsById.get(id)!, lang)}
            </button>
          ))}
        </div>

        <label className="field-label" htmlFor="pantry-match-search">
          {t.pantryMatch.haveTitle}
        </label>
        <input
          id="pantry-match-search"
          type="search"
          placeholder={t.pantryMatch.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {matches.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            {matches.map((p) => (
              <button
                key={p.id}
                type="button"
                className="pill btn-sm"
                onClick={() => {
                  add(p.id);
                  setQuery("");
                }}
              >
                + {getProductName(p, lang)}
              </button>
            ))}
          </div>
        )}

        {have.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            {have.map((id) => (
              <button key={id} type="button" className="pill btn-sm selected" onClick={() => remove(id)}>
                {getProductName(productsById.get(id)!, lang)} ✕
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <span className="field-label">{t.pantryMatch.restrictionsTitle}</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
          {ALLERGENS.map((a) => (
            <button key={a} type="button" className={`pill avoid btn-sm ${allergies.includes(a) ? "selected" : ""}`} onClick={() => toggleAllergen(a)}>
              {t.allergen[a]}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {RESTRICTION_TAGS.map((tag) => (
            <button key={tag} type="button" className={`pill btn-sm ${tags.includes(tag) ? "selected" : ""}`} onClick={() => toggleTag(tag)}>
              {t.tag[tag]}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary btn-block"
        disabled={have.length === 0}
        onClick={() => setRan(true)}
        style={{ marginBottom: 10 }}
      >
        {t.pantryMatch.generateBtn}
      </button>
      {have.length === 0 && <p className="muted">{t.pantryMatch.emptyHint}</p>}

      {ran && (
        <>
          <p className="muted" style={{ marginTop: 16 }}>
            {t.pantryMatch.disclaimer}
          </p>
          <h3>{t.pantryMatch.resultsTitle}</h3>
          {results.length === 0 ? (
            <div>
              <p className="muted">{t.pantryMatch.noMatches}</p>
              <p className="muted">{t.pantryMatch.noMatchesHint}</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingBottom: 20 }}>
              {results.map(({ dish, matchPercent, missingProductIds }) => (
                <button
                  key={dish.id}
                  type="button"
                  className="card fade-in-up"
                  style={{ display: "flex", gap: 12, alignItems: "center", textAlign: "left", cursor: "pointer" }}
                  onClick={() => onOpenRecipe(dish)}
                >
                  <div style={{ width: 64, height: 64, flexShrink: 0 }}>
                    <DishArt category={dish.category} imageUrl={dish.imageUrl} rounded="md" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <strong>{getDishName(dish, lang)}</strong>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                      <span className="tag">{t.pantryMatch.matchScore(matchPercent)}</span>
                      {missingProductIds.length > 0 && (
                        <span className="tag">{t.pantryMatch.missingIngredients(missingProductIds.length)}</span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
