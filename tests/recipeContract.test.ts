import { describe, expect, it } from "vitest";
import { RecipeSchema } from "../src/contracts/recipeContract";

describe("recipe contract", () => {
  it("acepta receta vacía inicial", () => {
    const now = new Date().toISOString();

    const recipe = RecipeSchema.parse({
      id: "recipe-1",
      name: "Bowl pollo arroz",
      source: "manual",
      servings: 1,
      ingredients: [],
      createdAt: now,
      updatedAt: now
    });

    expect(recipe.name).toBe("Bowl pollo arroz");
  });
});
