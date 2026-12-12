export type Lang = "ru" | "kk" | "en";

export const LANGUAGES: { value: Lang; label: string; emoji: string }[] = [
  { value: "ru", label: "Русский", emoji: "🇷🇺" },
  { value: "kk", label: "Қазақша", emoji: "🇰🇿" },
  { value: "en", label: "English", emoji: "🇬🇧" },
];

export interface DishTranslation {
  name: string;
  steps: string[];
  tips: string[];
}

export interface ProductTranslation {
  name: string;
}
