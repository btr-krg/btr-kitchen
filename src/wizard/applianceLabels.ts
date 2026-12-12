import type { Appliance } from "../data/types";

export const APPLIANCE_EMOJI: Record<Appliance, string> = {
  "плита_газ": "🔥",
  "плита_электро": "🌀",
  "духовка": "🔳",
  "микроволновка": "📦",
  "мультиварка": "🫕",
  "аэрогриль": "🍟",
  "пароварка": "♨️",
  "блендер": "🥤",
  "миксер": "🧁",
  "мясорубка": "🥩",
  "тостер": "🍞",
  "чайник": "🫖",
  "сковорода": "🍳",
  "кастрюля": "🥘",
  "казан": "🍲",
};

export const ALL_APPLIANCES = Object.keys(APPLIANCE_EMOJI) as Appliance[];
