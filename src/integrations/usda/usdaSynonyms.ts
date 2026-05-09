export const USDA_SPANISH_SYNONYMS: Record<string, string> = {
  "trutro de pollo": "chicken thigh",
  "pollo trutro": "chicken thigh",
  "pechuga de pollo": "chicken breast",
  "arroz cocido": "cooked rice",
  "arroz crudo": "raw rice",
  "papa cocida": "boiled potato",
  "papa": "potato",
  "avena": "oats",
  "huevo": "egg",
  "lentejas cocidas": "cooked lentils",
  "atun": "tuna",
  "atún": "tuna",
  "leche": "milk",
  "yogurt": "yogurt"
};

export function normalizeUsdaQuery(query: string): string {
  const clean = query.trim().toLowerCase();
  return USDA_SPANISH_SYNONYMS[clean] ?? clean;
}
