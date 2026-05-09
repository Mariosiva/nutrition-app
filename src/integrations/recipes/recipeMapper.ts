import { RecipeSchema, type Recipe } from "../../contracts/recipeContract";

export function createEmptyRecipeFromExternal(name: string, source: Recipe["source"], sourceRef?: string): Recipe {
  const now = new Date().toISOString();

  return RecipeSchema.parse({
    id: source + "-" + crypto.randomUUID(),
    name,
    source,
    sourceRef,
    tags: [],
    servings: 1,
    ingredients: [],
    createdAt: now,
    updatedAt: now
  });
}
