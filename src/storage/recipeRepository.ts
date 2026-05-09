import { db } from "./db";
import type { Recipe } from "../contracts/recipeContract";
import { RecipeSchema } from "../contracts/recipeContract";

export const recipeRepository = {
  async save(recipe: Recipe): Promise<string> {
    const parsed = RecipeSchema.parse(recipe);
    await db.recipes.put(parsed);
    return parsed.id;
  },

  async all(): Promise<Recipe[]> {
    return db.recipes.orderBy("name").toArray();
  }
};
