import { useState } from "react";
import productsData from "../../data/products.json";
import type { Product } from "../../data/types";
import { useLanguage } from "../../i18n/LanguageContext";
import { getProductName } from "../../i18n/localizeData";
import type { PantryLevel } from "../../planner/types";
import type { StepProps } from "../types";

const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));

const QUICK_ADD = ["sol", "sahar", "maslo-podsolnechnoe", "muka-1-sorta", "ris", "grechka", "yaitsa-1-kategorii", "moloko"];

const LEVEL_VALUES: PantryLevel[] = ["little", "half", "full"];

export function Step7Pantry({ answers, update }: StepProps) {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState("");

  const setLevel = (productId: string, level: PantryLevel) => {
    update({ pantry: { ...answers.pantry, [productId]: level } });
  };

  const remove = (productId: string) => {
    const next = { ...answers.pantry };
    delete next[productId];
    update({ pantry: next });
  };

  const add = (productId: string) => {
    if (answers.pantry[productId]) return;
    update({ pantry: { ...answers.pantry, [productId]: "half" } });
    setQuery("");
  };

  const matches =
    query.trim().length >= 2
      ? products
          .filter((p) => getProductName(p, lang).toLowerCase().includes(query.trim().toLowerCase()))
          .filter((p) => !answers.pantry[p.id])
          .slice(0, 6)
      : [];

  const selectedIds = Object.keys(answers.pantry);

  return (
    <div className="step-enter">
      <h2>{t.step7.title}</h2>
      <p>{t.step7.subtitle}</p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {QUICK_ADD.filter((id) => !answers.pantry[id]).map((id) => (
          <button key={id} type="button" className="pill" onClick={() => add(id)}>
            + {getProductName(productsById.get(id)!, lang)}
          </button>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <label className="field-label" htmlFor="pantry-search">
          {t.step7.searchLabel}
        </label>
        <input
          id="pantry-search"
          type="search"
          placeholder={t.step7.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {matches.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            {matches.map((p) => (
              <button key={p.id} type="button" className="pill" onClick={() => add(p.id)}>
                + {getProductName(p, lang)}
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedIds.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {selectedIds.map((id) => {
            const product = productsById.get(id);
            if (!product) return null;
            return (
              <div key={id} className="card" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                <span style={{ fontWeight: 600, flex: "1 1 120px" }}>{getProductName(product, lang)}</span>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {LEVEL_VALUES.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      className={`pill btn-sm ${answers.pantry[id] === lvl ? "selected" : ""}`}
                      onClick={() => setLevel(id, lvl)}
                    >
                      {t.step7.levels[lvl]}
                    </button>
                  ))}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(id)} aria-label="✕">
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
