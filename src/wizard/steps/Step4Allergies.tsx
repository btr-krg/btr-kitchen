import { useState } from "react";
import productsData from "../../data/products.json";
import type { Allergen, Product } from "../../data/types";
import { useLanguage } from "../../i18n/LanguageContext";
import { getProductName } from "../../i18n/localizeData";
import type { StepProps } from "../types";

const products = productsData as Product[];

const ALLERGEN_VALUES: { value: Allergen; emoji: string }[] = [
  { value: "gluten", emoji: "🌾" },
  { value: "lactose", emoji: "🥛" },
  { value: "eggs", emoji: "🥚" },
  { value: "fish", emoji: "🐟" },
  { value: "nuts", emoji: "🥜" },
  { value: "honey", emoji: "🍯" },
  { value: "soy", emoji: "🌱" },
];

export function Step4Allergies({ answers, update }: StepProps) {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState("");

  const toggleAllergen = (a: Allergen) => {
    const has = answers.allergies.includes(a);
    update({
      allergies: has ? answers.allergies.filter((x) => x !== a) : [...answers.allergies, a],
    });
  };

  const matches =
    query.trim().length >= 2
      ? products
          .filter((p) => getProductName(p, lang).toLowerCase().includes(query.trim().toLowerCase()))
          .filter((p) => !answers.dislikedProductIds.includes(p.id))
          .slice(0, 6)
      : [];

  const addCustom = (productId: string) => {
    update({ dislikedProductIds: [...answers.dislikedProductIds, productId] });
    setQuery("");
  };

  const customExcluded = answers.dislikedProductIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => !!p);

  return (
    <div className="step-enter">
      <h2>{t.step4.title}</h2>
      <p>{t.step4.subtitle}</p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
        {ALLERGEN_VALUES.map((a) => (
          <button
            key={a.value}
            type="button"
            className={`pill avoid ${answers.allergies.includes(a.value) ? "selected" : ""}`}
            onClick={() => toggleAllergen(a.value)}
          >
            {a.emoji} {t.allergen[a.value]}
          </button>
        ))}
      </div>

      <div className="card">
        <label className="field-label" htmlFor="other-allergy">
          {t.step4.otherLabel}
        </label>
        <input
          id="other-allergy"
          type="search"
          placeholder={t.step4.otherPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {matches.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            {matches.map((p) => (
              <button key={p.id} type="button" className="pill" onClick={() => addCustom(p.id)}>
                + {getProductName(p, lang)}
              </button>
            ))}
          </div>
        )}
        {customExcluded.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <span className="muted">{t.step4.excludedExtra}</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
              {customExcluded.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="pill avoid selected"
                  onClick={() =>
                    update({ dislikedProductIds: answers.dislikedProductIds.filter((id) => id !== p.id) })
                  }
                >
                  {getProductName(p, lang)} ✕
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <p className="muted" style={{ marginTop: 14 }}>
        {t.step4.footerNote}
      </p>
    </div>
  );
}
