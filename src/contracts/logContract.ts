import { z } from "zod";
import { NutritionPer100gSchema } from "./foodContract";

export const MealTypeSchema = z.enum([
  "breakfast",
  "lunch",
  "dinner",
  "snack",
  "other"
]);

export const FoodLogEntrySchema = z.object({
  id: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  meal: MealTypeSchema,
  foodId: z.string().min(1),
  foodNameSnapshot: z.string().min(1),
  grams: z.number().finite().positive().max(5000),
  nutrientsSnapshot: NutritionPer100gSchema,
  note: z.string().max(500).optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export type MealType = z.infer<typeof MealTypeSchema>;
export type FoodLogEntry = z.infer<typeof FoodLogEntrySchema>;
