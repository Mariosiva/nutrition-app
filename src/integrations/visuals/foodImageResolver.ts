import { normalizeIngredientName } from "../../domain/recipeMatch";

export type FoodImageSource =
  | "themealdb_ingredient"
  | "themealdb_meal"
  | "open_food_facts"
  | "spoonacular"
  | "placeholder";

export interface FoodImageCandidate {
  source: FoodImageSource;
  url: string;
  label: string;
}

export function getTheMealDbIngredientImage(ingredient: string, size: "small" | "medium" | "large" = "medium"): FoodImageCandidate {
  const clean = normalizeIngredientName(ingredient).replace(/\s+/g, "_");
  const suffix = size === "large" ? "/large" : size === "small" ? "/small" : "/medium";

  return {
    source: "themealdb_ingredient",
    url: `https://www.themealdb.com/images/ingredients/${encodeURIComponent(clean)}.png${suffix}`,
    label: "Imagen de ingrediente desde TheMealDB"
  };
}

export function resolveBestImage(candidates: Array<FoodImageCandidate | undefined | null>): FoodImageCandidate {
  const valid = candidates.find((candidate) => candidate?.url);

  if (valid) return valid;

  return {
    source: "placeholder",
    url: "",
    label: "Sin imagen disponible"
  };
}
