import { scaleNutrients } from "../domain/nutrition";
import type { Food } from "../contracts/foodContract";

export function previewFoodLog(food: Food, grams: number) {
  return {
    foodId: food.id,
    foodName: food.name,
    grams,
    nutrients: scaleNutrients(food.nutrientsPer100g, grams)
  };
}
