import { parseIngredientInput, scoreRecipeByIngredients } from "../../domain/recipeMatch";

export interface TheMealDbRecipeResult {
  id: string;
  title: string;
  image: string;
  source: "themealdb";
  usedIngredients: string[];
  missingIngredients: string[];
  unusedIngredients: string[];
  recipeCoveragePct: number;
  pantryUsagePct: number;
  instructions?: string;
}

async function filterBySingleIngredient(ingredient: string): Promise<any[]> {
  const normalized = ingredient.replace(/\s+/g, "_");
  const url = new URL("https://www.themealdb.com/api/json/v1/1/filter.php");
  url.searchParams.set("i", normalized);

  const response = await fetch(url.toString());
  if (!response.ok) throw new Error("TheMealDB filter error: " + response.status);

  const json = await response.json();
  return Array.isArray(json.meals) ? json.meals : [];
}

async function lookupMeal(id: string): Promise<any | null> {
  const url = new URL("https://www.themealdb.com/api/json/v1/1/lookup.php");
  url.searchParams.set("i", id);

  const response = await fetch(url.toString());
  if (!response.ok) throw new Error("TheMealDB lookup error: " + response.status);

  const json = await response.json();
  return Array.isArray(json.meals) && json.meals.length > 0 ? json.meals[0] : null;
}

function extractIngredients(meal: any): string[] {
  const items: string[] = [];

  for (let index = 1; index <= 20; index += 1) {
    const value = String(meal?.[`strIngredient${index}`] ?? "").trim();
    if (value) items.push(value);
  }

  return items;
}

export async function searchTheMealDbByIngredients(
  ingredientText: string,
  minCoveragePct = 90,
  maxLookups = 18
): Promise<TheMealDbRecipeResult[]> {
  const available = parseIngredientInput(ingredientText);
  if (available.length === 0) return [];

  const candidateMap = new Map<string, any>();

  for (const ingredient of available.slice(0, 8)) {
    const results = await filterBySingleIngredient(ingredient);
    for (const meal of results) {
      if (meal?.idMeal) candidateMap.set(String(meal.idMeal), meal);
    }
  }

  const candidates = Array.from(candidateMap.values()).slice(0, maxLookups);
  const output: TheMealDbRecipeResult[] = [];

  for (const candidate of candidates) {
    const details = await lookupMeal(String(candidate.idMeal));
    if (!details) continue;

    const required = extractIngredients(details);
    const score = scoreRecipeByIngredients(available, required, minCoveragePct);
    if (!score.passesThreshold) continue;

    output.push({
      id: String(details.idMeal),
      title: String(details.strMeal ?? "Receta TheMealDB"),
      image: String(details.strMealThumb ?? ""),
      source: "themealdb",
      usedIngredients: score.usedIngredients,
      missingIngredients: score.missingIngredients,
      unusedIngredients: score.unusedPantryIngredients,
      recipeCoveragePct: score.recipeCoveragePct,
      pantryUsagePct: score.pantryUsagePct,
      instructions: String(details.strInstructions ?? "")
    });
  }

  return output.sort((a, b) => b.recipeCoveragePct - a.recipeCoveragePct || b.pantryUsagePct - a.pantryUsagePct);
}
