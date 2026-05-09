import type { NutritionTotals } from "./nutrition";
import { sumNutrients } from "./nutrition";

export function calculateRecipeTotals(items: NutritionTotals[]): NutritionTotals {
  return sumNutrients(items);
}
