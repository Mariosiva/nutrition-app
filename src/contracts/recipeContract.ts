import { z } from "zod";
import { NutritionPer100gSchema } from "./foodContract";

export const RecipeIngredientSchema = z.object({
  foodId: z.string().min(1),
  foodNameSnapshot: z.string().min(1),
  grams: z.number().finite().positive().max(10000)
});

export const RecipeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(180),
  source: z.enum(["local", "manual", "themealdb", "spoonacular", "edamam", "imported"]),
  sourceRef: z.string().optional(),
  tags: z.array(z.string()).default([]),
  servings: z.number().finite().positive().max(50).default(1),
  ingredients: z.array(RecipeIngredientSchema).default([]),
  nutrientsTotal: NutritionPer100gSchema.optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export type Recipe = z.infer<typeof RecipeSchema>;
export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;
