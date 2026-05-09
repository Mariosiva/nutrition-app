import { z } from "zod";

export const FoodSourceSchema = z.enum([
  "local",
  "manual",
  "usda",
  "open_food_facts",
  "recipe",
  "imported"
]);

export const FoodCategorySchema = z.enum([
  "protein",
  "carb",
  "fat",
  "vegetable",
  "fruit",
  "dairy",
  "legume",
  "processed",
  "drink",
  "mixed",
  "unknown"
]);

export const NutritionPer100gSchema = z.object({
  kcal: z.number().finite().min(0).max(1000),
  proteinG: z.number().finite().min(0).max(100),
  carbsG: z.number().finite().min(0).max(100),
  fatG: z.number().finite().min(0).max(100),
  fiberG: z.number().finite().min(0).max(100).default(0),
  sodiumMg: z.number().finite().min(0).max(100000).default(0)
});

export const FoodSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(180),
  brand: z.string().max(120).optional(),
  source: FoodSourceSchema,
  sourceRef: z.string().optional(),
  category: FoodCategorySchema.default("unknown"),
  servingBasis: z.literal("per_100g").default("per_100g"),
  rawOrCooked: z.enum(["raw", "cooked", "unknown"]).default("unknown"),
  nutrientsPer100g: NutritionPer100gSchema,
  confidence: z.number().finite().min(0).max(1).default(0.8),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export type Food = z.infer<typeof FoodSchema>;
export type NutritionPer100g = z.infer<typeof NutritionPer100gSchema>;

export function parseFood(input: unknown): Food {
  return FoodSchema.parse(input);
}
