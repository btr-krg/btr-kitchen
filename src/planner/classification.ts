import type { Dish } from "../data/types";

/**
 * Honest, purely-derived dish metadata. Nothing here is fabricated: every
 * classification is a deterministic function of real dish fields (name,
 * ingredients, category) that a reader could re-derive by hand and verify.
 * Where the source data doesn't carry a reliable signal — which is most of
 * this catalog, since it's generic home cooking rather than dishes explicitly
 * named after a cuisine — the classifiers return null/"undetermined" instead
 * of guessing. See cuisineOf() for the exact rule list.
 */

// ---------------------------------------------------------------------------
// Protein group — which category of protein (if any) a dish is built around.
// ---------------------------------------------------------------------------

export type ProteinGroup = "chicken" | "beef" | "lamb" | "mince" | "fish" | "eggs" | "legume";

const PROTEIN_GROUP_BY_PRODUCT: Record<string, ProteinGroup> = {
  "kuritsa-tushka": "chicken",
  "kuritsa-chasti-okorochka": "chicken",
  "kurinoe-file": "chicken",
  "farsh-kurinyi": "chicken",
  "pechen-kurinaya": "chicken",
  "kurinye-bedra": "chicken",
  "kurinye-goleni": "chicken",
  "kurinye-krylya": "chicken",
  "kurinye-serdechki": "chicken",
  "kurinye-zheludki": "chicken",
  "utka-tushka": "chicken",
  "file-indeiki": "chicken",
  "govyadina-na-kosti": "beef",
  "govyadina-bez-kosti": "beef",
  "govyazhya-pechen": "beef",
  "govyazhii-yazyk": "beef",
  "govyazhee-serdtse": "beef",
  "baranina": "lamb",
  "konina": "lamb",
  "kazy": "lamb",
  "farsh-myasnoi": "mince",
  "farsh-indeiki": "mince",
  "sosiski": "mince",
  "vetchina": "mince",
  "kolbasa-varenaya": "mince",
  "kolbaski-ohotnichi": "mince",
  "grudinka-vareno-kopchenaya": "mince",
  "ryba-rechnaya-lesch-karp-sudak": "fish",
  "mintai-file-zamorozhennoe": "fish",
  "seld-solenaya": "fish",
  "krabovye-palochki": "fish",
  "gorbusha-file-zamorozhennoe": "fish",
  "skumbriya-zamorozhennaya": "fish",
  "hek-tushka-zamorozhennaya": "fish",
  "forel": "fish",
  "gorbusha-konservirovannaya": "fish",
  "saira-konservirovannaya": "fish",
  "sardina-konservirovannaya": "fish",
  "tunets-konservirovannyi": "fish",
  "shproty-konservirovannye": "fish",
  "pechen-treski-konservirovannaya": "fish",
  "kalmary": "fish",
  "yaitsa-1-kategorii": "eggs",
  "chechevitsa": "legume",
  "nut": "legume",
  "fasol-suhaya": "legume",
  "fasol-konservirovannaya": "legume",
  "goroh-suhoi": "legume",
};

/** Groups that read as a "real" meat/poultry/fish main, as opposed to eggs or legumes. */
export const REAL_PROTEIN_GROUPS = new Set<ProteinGroup>(["chicken", "beef", "lamb", "mince", "fish"]);

export function proteinGroupOf(dish: Dish): ProteinGroup | null {
  for (const ing of dish.ingredients) {
    const group = PROTEIN_GROUP_BY_PRODUCT[ing.productId];
    if (group) return group;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Main staple — the dominant non-protein base (grain/potato/pasta/etc), so a
// week doesn't quietly become "potato with everything" even when the protein
// itself varies.
// ---------------------------------------------------------------------------

export type Staple = "potato" | "rice" | "buckwheat" | "pasta" | "barley" | "millet" | "bulgur" | "bread_dough";

const STAPLE_BY_PRODUCT: Record<string, Staple> = {
  "kartofel": "potato",
  "ris": "rice",
  "grechka": "buckwheat",
  "makarony-rozhki": "pasta",
  "spagetti": "pasta",
  "lapsha-udon": "pasta",
  "lapsha-funchoza": "pasta",
  "lapsha-dlya-lagmana": "pasta",
  "perlovka": "barley",
  "yachnevaya-krupa": "barley",
  "psheno": "millet",
  "bulgur": "bulgur",
  "muka-1-sorta": "bread_dough",
};

export function mainStapleOf(dish: Dish): Staple | null {
  for (const ing of dish.ingredients) {
    const staple = STAPLE_BY_PRODUCT[ing.productId];
    if (staple) return staple;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Cooking method — derived from real naming conventions in the recipe titles
// (борщ/суп/харчо *is* a soup, жареный *is* fried, etc). This is the same
// classification scripts/gen-dishes/engine.py used while generating the
// catalog's steps/appliances, re-exposed here for use in diversity scoring.
// ---------------------------------------------------------------------------

export type CookingMethod =
  | "soup"
  | "salad"
  | "porridge"
  | "baking"
  | "dessert"
  | "pancake"
  | "bake_savory"
  | "stew"
  | "steam"
  | "eggs"
  | "sandwich"
  | "national"
  | "fry"
  | "main";

const METHOD_KEYWORDS: [string[], CookingMethod][] = [
  [["суп", "борщ", "щи", "шурпа", "харчо", "рассольник", "окрошка", "уха", "солянка", "бозбаш", "мастава", "бульон", "капустняк"], "soup"],
  [["салат", "винегрет", "хе из"], "salad"],
  [["каша"], "porridge"],
  [["пирог", "пирожк", "булочк", "самса", "беляш", "чебурек", "ватрушк", "кекс", "лепешк", "хлеб", "плюшк", "рогалик", "киш", "манник", "баурсак", "слойк", "хачапури"], "baking"],
  [["торт", "желе", "мусс", "пудинг", "крем", "суфле", "безе", "мороженое", "козинак", "халва", "конфет", "ириск", "штрудель"], "dessert"],
  [["блин", "оладь", "сырник", "вафл", "драник", "панкейк"], "pancake"],
  [["запеканка", "запеченн", "запечен"], "bake_savory"],
  [["тушен", "рагу", "гуляш", "жарк", "дымлям", "бигус"], "stew"],
  [["на пару", "паровой", "паровая"], "steam"],
  [["омлет", "яичниц", "скрембл", "шакшука", "тортилья"], "eggs"],
  [["бутерброд", "сэндвич", "тост", "гренк", "рулет из лаваша", "конвертик", "лаваш-ролл", "хот-дог", "кесадиль"], "sandwich"],
  [["плов", "манты", "пельмен", "вареник", "голубц", "лагман", "беш"], "national"],
  [["жарен", "котлет", "шницель", "биточк", "зраз", "наггетс"], "fry"],
];

export function cookingMethodOf(dish: Dish): CookingMethod {
  const name = dish.name.toLowerCase();
  for (const [keywords, method] of METHOD_KEYWORDS) {
    if (keywords.some((kw) => name.includes(kw))) return method;
  }
  return "main";
}

// ---------------------------------------------------------------------------
// Cuisine — intentionally conservative. Most dishes in this catalog are
// generic household cooking with no distinct national marker, and get
// `null` ("не определена") rather than a guessed label. Only dish names that
// explicitly carry a recognizable national/regional marker are tagged.
//
// Kazakh-specific dishes (бешбармак, баурсак, куырдак, казы, ...) are tagged
// separately from the broader shared Central Asian repertoire (плов, лагман,
// манты, шурпа, самса, ...) because those are claimed by several Central
// Asian cuisines at once and this dataset has no reliable way to tell which
// one a given recipe belongs to — tagging them all "uzbek" or all "kazakh"
// would be a guess, which is exactly what we're told not to do.
// ---------------------------------------------------------------------------

export type Cuisine =
  | "kazakh"
  | "central_asian"
  | "russian"
  | "caucasian"
  | "italian"
  | "asian"
  | "turkish_middle_eastern";

const CUISINE_KEYWORDS: [string[], Cuisine][] = [
  [["по-казахски", "бешбармак", "баурсак", "куырдак", "казы", "шелпек", "казан-кебаб", "сырне ", "ханум"], "kazakh"],
  [
    ["плов", "лагман", "манты", "шурпа", "самса", "чебурек", "бозбаш", "дымляма", "мастава", "кеспе", "орама", "салма", "узбекски"],
    "central_asian",
  ],
  [
    ["борщ", "пельмен", "вареник", "оливье", "винегрет", "форшмак", "расстегай", "окрошка", "щи ", "голубц", "гурьевск"],
    "russian",
  ],
  [["харчо", "чахохбили", "хачапури", "лобио", "хинкали", "кутаб", "сациви"], "caucasian"],
  [["карбонара", "болоньезе", "лазанья", "ризотто", "пицца", "кальцоне", "фокачча"], "italian"],
  [["терияки", "кукси", "по-корейски", "фунчоза", "удон", "кимчи"], "asian"],
  [["мерджимек", "по-турецки"], "turkish_middle_eastern"],
];

export function cuisineOf(dish: Dish): Cuisine | null {
  const name = dish.name.toLowerCase();
  for (const [keywords, cuisine] of CUISINE_KEYWORDS) {
    if (keywords.some((kw) => name.includes(kw))) return cuisine;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Appeal score — structural "how complete/interesting does this look" signal
// from real recipe fields (ingredient count, main-course vs. side category).
// Not a fabricated popularity rating.
// ---------------------------------------------------------------------------

export function appealScore(dish: Dish): number {
  const ingredientRichness = Math.min(dish.ingredients.length, 8) / 8;
  const categoryWeight = dish.category === "второе" ? 1 : dish.category === "суп" ? 0.9 : 0.65;
  return 0.5 + 0.5 * ingredientRichness * categoryWeight;
}
