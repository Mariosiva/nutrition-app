import { getApiConnections, hasEdamamKeys, hasSpoonacularKey } from "../../storage/apiIntegrationVault";
import { parseIngredientInput, scoreRecipeByIngredients } from "../../domain/recipeMatch";
import { searchSpoonacularByIngredients } from "./spoonacularIngredientSearch";
import { searchTheMealDbByIngredients } from "./theMealDbIngredientSearch";

export interface UnifiedRecipeResult {
  id: string;
  title: string;
  image: string;
  source: "TheMealDB" | "Spoonacular" | "Edamam";
  url?: string;
  usedIngredients: string[];
  missingIngredients: string[];
  unusedIngredients: string[];
  recipeCoveragePct: number;
  pantryUsagePct: number;
  calories?: number;
  dietLabels?: string[];
  healthLabels?: string[];
}

function dedupRecipes(recipes: UnifiedRecipeResult[]): UnifiedRecipeResult[] {
  const map = new Map<string, UnifiedRecipeResult>();

  for (const recipe of recipes) {
    const key = (recipe.source + "::" + recipe.title).toLowerCase();
    const existing = map.get(key);

    if (!existing || recipe.recipeCoveragePct > existing.recipeCoveragePct) {
      map.set(key, recipe);
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.recipeCoveragePct - a.recipeCoveragePct || b.pantryUsagePct - a.pantryUsagePct
  );
}

async function searchEdamamByIngredients(
  ingredientText: string,
  minCoveragePct: number,
  number = 12
): Promise<UnifiedRecipeResult[]> {
  const keys = getApiConnections();
  const available = parseIngredientInput(ingredientText);

  if (!keys.edamamAppId || !keys.edamamAppKey) return [];
  if (available.length === 0) return [];

  const url = new URL("https://api.edamam.com/api/recipes/v2");
  url.searchParams.set("type", "public");
  url.searchParams.set("q", available.join(" "));
  url.searchParams.set("app_id", keys.edamamAppId);
  url.searchParams.set("app_key", keys.edamamAppKey);

  const response = await fetch(url.toString());
  if (!response.ok) throw new Error("Edamam recipe search error: " + response.status);

  const json = await response.json();
  const hits = Array.isArray(json.hits) ? json.hits.slice(0, number) : [];

  return hits
    .map((hit: any) => {
      const recipe = hit.recipe ?? {};
      const required = Array.isArray(recipe.ingredientLines) ? recipe.ingredientLines : [];
      const score = scoreRecipeByIngredients(available, required, minCoveragePct);

      return {
        id: String(recipe.uri ?? recipe.url ?? crypto.randomUUID()),
        title: String(recipe.label ?? "Receta Edamam"),
        image: String(recipe.image ?? ""),
        source: "Edamam" as const,
        url: recipe.url ? String(recipe.url) : undefined,
        usedIngredients: score.usedIngredients,
        missingIngredients: score.missingIngredients,
        unusedIngredients: score.unusedPantryIngredients,
        recipeCoveragePct: score.recipeCoveragePct,
        pantryUsagePct: score.pantryUsagePct,
        calories: Number.isFinite(recipe.calories) ? Math.round(Number(recipe.calories)) : undefined,
        dietLabels: Array.isArray(recipe.dietLabels) ? recipe.dietLabels.map(String) : [],
        healthLabels: Array.isArray(recipe.healthLabels) ? recipe.healthLabels.slice(0, 8).map(String) : []
      };
    })
    .filter((recipe: UnifiedRecipeResult) => recipe.recipeCoveragePct >= minCoveragePct);
}

export async function searchRecipesFromConfiguredApis(
  ingredientText: string,
  minCoveragePct = 90
): Promise<UnifiedRecipeResult[]> {
  const results: UnifiedRecipeResult[] = [];

  const mealDb = await searchTheMealDbByIngredients(ingredientText, minCoveragePct, 18);
  results.push(
    ...mealDb.map((item) => ({
      ...item,
      source: "TheMealDB" as const
    }))
  );

  if (hasSpoonacularKey()) {
    const spoonacular = await searchSpoonacularByIngredients(ingredientText, minCoveragePct, 12);
    results.push(
      ...spoonacular.map((item) => ({
        ...item,
        source: "Spoonacular" as const
      }))
    );
  }

  if (hasEdamamKeys()) {
    const edamam = await searchEdamamByIngredients(ingredientText, minCoveragePct, 12);
    results.push(...edamam);
  }

  return dedupRecipes(results).slice(0, 30);
}
