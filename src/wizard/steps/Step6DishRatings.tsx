import dishesData from "../../data/dishes.json";
import type { Dish } from "../../data/types";
import { useLanguage } from "../../i18n/LanguageContext";
import { getDishName } from "../../i18n/localizeData";
import type { DishRating } from "../../planner/types";
import type { StepProps } from "../types";

const dishes = dishesData as Dish[];

const POPULAR_DISH_IDS = [
  "plov-s-kuritsei",
  "plov-s-govyadinoi",
  "beshbarmak",
  "lagman-sup",
  "borsch-klassicheskii",
  "manty-s-myasom",
  "pelmeni-domashnie",
  "golubtsy",
  "kurinye-kotlety",
  "myasnye-kotlety",
  "grechnevaya-kasha-na-moloke",
  "syrniki-klassicheskie",
  "bliny-na-moloke",
  "baursaki",
  "okroshka-na-kefire",
  "seledka-pod-shuboi",
  "vinegret",
  "kartofelnoe-pyure",
  "ryba-zharenaya-na-skovorode",
  "shurpa",
];

const dishesById = new Map(dishes.map((d) => [d.id, d]));

const RATING_VALUES: { value: DishRating; emoji: string }[] = [
  { value: "love", emoji: "😍" },
  { value: "ok", emoji: "🙂" },
  { value: "avoid", emoji: "🙅" },
];

export function Step6DishRatings({ answers, update }: StepProps) {
  const { t, lang } = useLanguage();
  const setRating = (dishId: string, rating: DishRating) => {
    const current = answers.dishRatings[dishId];
    const next = { ...answers.dishRatings };
    if (current === rating) {
      delete next[dishId];
    } else {
      next[dishId] = rating;
    }
    update({ dishRatings: next });
  };

  return (
    <div className="step-enter">
      <h2>{t.step6.title}</h2>
      <p>{t.step6.subtitle}</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {POPULAR_DISH_IDS.map((id) => {
          const dish = dishesById.get(id);
          if (!dish) return null;
          const rating = answers.dishRatings[id];
          return (
            <div key={id} className="card" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span style={{ fontWeight: 600, flex: "1 1 160px" }}>{getDishName(dish, lang)}</span>
              <div style={{ display: "flex", gap: 6 }}>
                {RATING_VALUES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    className={`pill btn-sm ${r.value} ${rating === r.value ? "selected" : ""}`}
                    onClick={() => setRating(id, r.value)}
                    aria-label={t.step6.ratings[r.value]}
                    title={t.step6.ratings[r.value]}
                  >
                    {r.emoji}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
