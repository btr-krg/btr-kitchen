import { useState } from "react";
import productsData from "../../data/products.json";
import type { Product } from "../../data/types";
import { useLanguage } from "../../i18n/LanguageContext";
import { getProductName } from "../../i18n/localizeData";
import type { StepProps } from "../types";

const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));

const COMMON_DISLIKE_GROUPS: { key: "mushrooms" | "lamb" | "fish" | "liver" | "onion" | "milk" | "horse" | "eggs"; emoji: string; productIds: string[] }[] = [
  { key: "mushrooms", emoji: "🍄", productIds: ["shampinony"] },
  { key: "lamb", emoji: "🐑", productIds: ["baranina"] },
  {
    key: "fish",
    emoji: "🐟",
    productIds: ["ryba-rechnaya-lesch-karp-sudak", "mintai-file-zamorozhennoe", "seld-solenaya"],
  },
  { key: "liver", emoji: "🫘", productIds: ["pechen-kurinaya"] },
  { key: "onion", emoji: "🧅", productIds: ["luk"] },
  { key: "milk", emoji: "🥛", productIds: ["moloko"] },
  { key: "horse", emoji: "🐎", productIds: ["konina"] },
  { key: "eggs", emoji: "🥚", productIds: ["yaitsa-1-kategorii"] },
];

export function Step5Dislikes({ answers, update }: StepProps) {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState("");

  const isGroupSelected = (ids: string[]) => ids.every((id) => answers.dislikedProductIds.includes(id));

  const toggleGroup = (ids: string[]) => {
    const selected = isGroupSelected(ids);
    const next = selected
      ? answers.dislikedProductIds.filter((id) => !ids.includes(id))
      : [...new Set([...answers.dislikedProductIds, ...ids])];
    update({ dislikedProductIds: next });
  };

  const matches =
    query.trim().length >= 2
      ? products
          .filter((p) => getProductName(p, lang).toLowerCase().includes(query.trim().toLowerCase()))
          .filter((p) => !answers.dislikedProductIds.includes(p.id))
          .slice(0, 6)
      : [];

  const addProduct = (id: string) => {
    update({ dislikedProductIds: [...answers.dislikedProductIds, id] });
    setQuery("");
  };

  const removeProduct = (id: string) => {
    update({ dislikedProductIds: answers.dislikedProductIds.filter((x) => x !== id) });
  };

  const selectedExtra = answers.dislikedProductIds.filter(
    (id) => !COMMON_DISLIKE_GROUPS.some((c) => c.productIds.includes(id)),
  );

  return (
    <div className="step-enter">
      <h2>{t.step5.title}</h2>
      <p>{t.step5.subtitle}</p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
        {COMMON_DISLIKE_GROUPS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`pill ${isGroupSelected(item.productIds) ? "selected" : ""}`}
            onClick={() => toggleGroup(item.productIds)}
          >
            {item.emoji} {t.step5.common[item.key]}
          </button>
        ))}
      </div>

      <div className="card">
        <label className="field-label" htmlFor="dislike-search">
          {t.step5.searchLabel}
        </label>
        <input
          id="dislike-search"
          type="search"
          placeholder={t.step5.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {matches.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            {matches.map((p) => (
              <button key={p.id} type="button" className="pill" onClick={() => addProduct(p.id)}>
                + {getProductName(p, lang)}
              </button>
            ))}
          </div>
        )}
        {selectedExtra.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <span className="muted">{t.step5.alsoExcluded}</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
              {selectedExtra.map((id) => {
                const product = productsById.get(id);
                return (
                  <button
                    key={id}
                    type="button"
                    className="pill avoid selected"
                    onClick={() => removeProduct(id)}
                  >
                    {product ? getProductName(product, lang) : id} ✕
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
