export type BaseUnit = "g" | "ml" | "pcs";

export type Allergen =
  | "gluten"
  | "lactose"
  | "eggs"
  | "fish"
  | "nuts"
  | "honey"
  | "soy";

export interface Product {
  id: string;
  name: string;
  category: string;
  priceUnit: string;
  priceKzt: number;
  baseUnit: BaseUnit;
  pricePerBaseUnit: number;
  packageAmount: number;
  packageLabel: string;
  caloriesPer100: number;
  caloriesPerBaseUnit: number;
  /** Grams per 100g (or 100ml) of raw product — standard nutrition-label values. */
  proteinPer100: number;
  fatPer100: number;
  carbsPer100: number;
  /** Grams per the product's baseUnit (g/ml/pcs), mirrors caloriesPerBaseUnit for diary math. */
  proteinPerBaseUnit: number;
  fatPerBaseUnit: number;
  carbsPerBaseUnit: number;
  allergens: Allergen[];
  estimated: boolean;
  updated: string;
}

export type MealType = "завтрак" | "обед" | "полдник" | "ужин" | "перекус";

export type DishCategory =
  | "каша"
  | "суп"
  | "второе"
  | "гарнир"
  | "салат"
  | "выпечка"
  | "напиток"
  | "закуска"
  | "десерт";

export type Appliance =
  | "плита_газ"
  | "плита_электро"
  | "духовка"
  | "микроволновка"
  | "мультиварка"
  | "аэрогриль"
  | "пароварка"
  | "блендер"
  | "миксер"
  | "мясорубка"
  | "тостер"
  | "чайник"
  | "сковорода"
  | "кастрюля"
  | "казан";

export type DishTag = "бюджетное" | "быстрое" | "детское" | "постное";

export interface DishIngredient {
  productId: string;
  amount: number;
}

export interface Dish {
  id: string;
  name: string;
  mealTypes: MealType[];
  category: DishCategory;
  ingredients: DishIngredient[];
  appliances: Appliance[];
  applianceAlternatives?: Appliance[][];
  cookTimeMin: number;
  difficulty: "легко" | "средне" | "сложно";
  fridgeLifeDays: number;
  batchCookable: boolean;
  steps: string[];
  tips: string[];
  tags: DishTag[];
  imageUrl?: string;
}
