import { getApiConnections } from "../../storage/apiIntegrationVault";
import { parseIngredientInput } from "../../domain/recipeMatch";

export interface NormalizedIngredientRecipe {
  id: string;
  title: string;
  image: string;
  source: "spoonacular";
  usedIngredients: string[];
  missingIngredients: string[];
  unusedIngredients: string[];
  recipeCoveragePct: number;
  pantryUsagePct: number;
}

export async function searchSpoonacularByIngredients(
  ingredientText: string,
  minCoveragePct = 90,
  number = 12
): Promise<NormalizedIngredientRecipe[]> {
  const keys = getApiConnections();
  const ingredients = parseIngredientInput(ingredientText);

  if (!keys.spoonacularApiKey) throw new Error("Falta configurar Spoonacular API Key en Ajustes.");
  if (ingredients.length === 0) return [];

  const url = new URL("https://api.spoonacular.com/recipes/findByIngredients");
  url.searchParams.set("apiKey", keys.spoonacularApiKey);
  url.searchParams.set("ingredients", ingredients.join(","));
  url.searchParams.set("number", String(number));
  url.searchParams.set("ranking", "1");
  url.searchParams.set("ignorePantry", "true");

  const response = await fetch(url.toString());
  if (!response.ok) throw new Error("Spoonacular findByIngredients error: " + response.status);

  const raw = (await response.json()) as any[];

  return raw
    .map((recipe) => {
      const used = recipe.usedIngredients?.map((item: any) => item.name).filter(Boolean) ?? [];
      const missing = recipe.missedIngredients?.map((item: any) => item.name).filter(Boolean) ?? [];
      const unused = recipe.unusedIngredients?.map((item: any) => item.name).filter(Boolean) ?? [];
      const totalRequired = used.length + missing.length;
      const recipeCoveragePct = totalRequired > 0 ? Math.round((used.length / totalRequired) * 100) : 0;
      const pantryUsagePct = ingredients.length > 0 ? Math.round(((ingredients.length - unused.length) / ingredients.length) * 100) : 0;

      return {
        id: String(recipe.id),
        title: String(recipe.title ?? "Receta Spoonacular"),
        image: String(recipe.image ?? ""),
        source: "spoonacular" as const,
        usedIngredients: used,
        missingIngredients: missing,
        unusedIngredients: unused,
        recipeCoveragePct,
        pantryUsagePct
      };
    })
    .filter((recipe) => recipe.recipeCoveragePct >= minCoveragePct)
    .sort((a, b) => b.recipeCoveragePct - a.recipeCoveragePct || b.pantryUsagePct - a.pantryUsagePct);
}
