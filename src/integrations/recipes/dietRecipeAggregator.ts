import { getApiConnections } from "../../storage/apiConnectionStore";
import { parseIngredientInput } from "../../domain/recipeMatch";

export type RecipeApiSource = "TheMealDB" | "Spoonacular" | "Edamam";

export interface DietRecipeResult {
  id: string;
  title: string;
  image: string;
  source: RecipeApiSource;
  usedIngredients: string[];
  missingIngredients: string[];
  recipeCoveragePct: number;
  url?: string;
  calories?: number;
  proteinG?: number;
  dietLabels?: string[];
}

async function filterTheMealDbByIngredient(ingredient: string): Promise<any[]> {
  const url = new URL("https://www.themealdb.com/api/json/v1/1/filter.php");
  url.searchParams.set("i", ingredient.replace(/\s+/g, "_"));

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("TheMealDB error: " + response.status);
  }

  const json = await response.json();
  return Array.isArray(json.meals) ? json.meals : [];
}

async function lookupTheMealDbMeal(id: string): Promise<any | null> {
  const url = new URL("https://www.themealdb.com/api/json/v1/1/lookup.php");
  url.searchParams.set("i", id);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("TheMealDB lookup error: " + response.status);
  }

  const json = await response.json();
  return Array.isArray(json.meals) && json.meals[0] ? json.meals[0] : null;
}

function extractTheMealDbIngredients(meal: any): string[] {
  const items: string[] = [];

  for (let index = 1; index <= 20; index += 1) {
    const value = String(meal?.[`strIngredient${index}`] ?? "").trim();
    if (value) items.push(value.toLowerCase());
  }

  return items;
}

function ingredientMatches(a: string, b: string): boolean {
  const x = a.toLowerCase().trim();
  const y = b.toLowerCase().trim();

  if (!x || !y) return false;
  if (x === y) return true;
  if (x.includes(y)) return true;
  if (y.includes(x)) return true;

  const xTokens = new Set(x.split(/\s+/g).filter((t) => t.length > 2));
  const yTokens = y.split(/\s+/g).filter((t) => t.length > 2);

  if (yTokens.length === 0) return false;

  const hits = yTokens.filter((token) => xTokens.has(token)).length;
  return hits / yTokens.length >= 0.66;
}

function scoreIngredients(available: string[], required: string[]) {
  const used: string[] = [];
  const missing: string[] = [];

  for (const req of required) {
    const found = available.some((item) => ingredientMatches(item, req));

    if (found) used.push(req);
    else missing.push(req);
  }

  const total = used.length + missing.length;
  const pct = total > 0 ? Math.round((used.length / total) * 100) : 0;

  return { used, missing, pct };
}

async function searchTheMealDb(ingredientsText: string, minCoveragePct: number): Promise<DietRecipeResult[]> {
  const ingredients = parseIngredientInput(ingredientsText);

  if (ingredients.length === 0) return [];

  const candidateMap = new Map<string, any>();

  for (const ingredient of ingredients.slice(0, 6)) {
    const results = await filterTheMealDbByIngredient(ingredient);

    for (const meal of results) {
      if (meal?.idMeal) candidateMap.set(String(meal.idMeal), meal);
    }
  }

  const candidates = Array.from(candidateMap.values()).slice(0, 18);
  const output: DietRecipeResult[] = [];

  for (const candidate of candidates) {
    const details = await lookupTheMealDbMeal(String(candidate.idMeal));
    if (!details) continue;

    const required = extractTheMealDbIngredients(details);
    const score = scoreIngredients(ingredients, required);

    if (score.pct < minCoveragePct) continue;

    output.push({
      id: String(details.idMeal),
      title: String(details.strMeal ?? "Receta"),
      image: String(details.strMealThumb ?? ""),
      source: "TheMealDB",
      usedIngredients: score.used,
      missingIngredients: score.missing,
      recipeCoveragePct: score.pct,
      url: details.strSource ? String(details.strSource) : undefined
    });
  }

  return output;
}

async function searchSpoonacular(ingredientsText: string, minCoveragePct: number): Promise<DietRecipeResult[]> {
  const settings = getApiConnections();
  const ingredients = parseIngredientInput(ingredientsText);

  if (!settings.spoonacularApiKey || ingredients.length === 0) return [];

  const url = new URL("https://api.spoonacular.com/recipes/findByIngredients");
  url.searchParams.set("apiKey", settings.spoonacularApiKey);
  url.searchParams.set("ingredients", ingredients.join(","));
  url.searchParams.set("number", "12");
  url.searchParams.set("ranking", "1");
  url.searchParams.set("ignorePantry", "true");

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("Spoonacular error: " + response.status);
  }

  const raw = await response.json();
  const items = Array.isArray(raw) ? raw : [];

  return items
    .map((recipe: any): DietRecipeResult => {
      const used = Array.isArray(recipe.usedIngredients)
        ? recipe.usedIngredients.map((item: any) => String(item.name ?? "")).filter(Boolean)
        : [];

      const missing = Array.isArray(recipe.missedIngredients)
        ? recipe.missedIngredients.map((item: any) => String(item.name ?? "")).filter(Boolean)
        : [];

      const total = used.length + missing.length;
      const pct = total > 0 ? Math.round((used.length / total) * 100) : 0;

      return {
        id: String(recipe.id),
        title: String(recipe.title ?? "Receta"),
        image: String(recipe.image ?? ""),
        source: "Spoonacular",
        usedIngredients: used,
        missingIngredients: missing,
        recipeCoveragePct: pct
      };
    })
    .filter((item: DietRecipeResult) => item.recipeCoveragePct >= minCoveragePct);
}

async function searchEdamam(ingredientsText: string, minCoveragePct: number): Promise<DietRecipeResult[]> {
  const settings = getApiConnections();
  const ingredients = parseIngredientInput(ingredientsText);

  if (!settings.edamamAppId || !settings.edamamAppKey || ingredients.length === 0) return [];

  const url = new URL("https://api.edamam.com/api/recipes/v2");
  url.searchParams.set("type", "public");
  url.searchParams.set("q", ingredients.join(" "));
  url.searchParams.set("app_id", settings.edamamAppId);
  url.searchParams.set("app_key", settings.edamamAppKey);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("Edamam error: " + response.status);
  }

  const json = await response.json();
  const hits = Array.isArray(json.hits) ? json.hits : [];

  return hits
    .map((hit: any): DietRecipeResult => {
      const recipe = hit.recipe ?? {};
      const required = Array.isArray(recipe.ingredientLines)
        ? recipe.ingredientLines.map((x: any) => String(x))
        : [];

      const score = scoreIngredients(ingredients, required);

      return {
        id: String(recipe.uri ?? crypto.randomUUID()),
        title: String(recipe.label ?? "Receta Edamam"),
        image: String(recipe.image ?? ""),
        source: "Edamam",
        usedIngredients: score.used,
        missingIngredients: score.missing,
        recipeCoveragePct: score.pct,
        url: recipe.url ? String(recipe.url) : undefined,
        calories: Number.isFinite(recipe.calories) ? Math.round(Number(recipe.calories)) : undefined,
        dietLabels: Array.isArray(recipe.dietLabels) ? recipe.dietLabels.map(String) : []
      };
    })
    .filter((item: DietRecipeResult) => item.recipeCoveragePct >= minCoveragePct);
}

export async function searchDietRecipesAcrossApis(
  ingredientsText: string,
  minCoveragePct = 70
): Promise<DietRecipeResult[]> {
  const results = await Promise.allSettled([
    searchTheMealDb(ingredientsText, minCoveragePct),
    searchSpoonacular(ingredientsText, minCoveragePct),
    searchEdamam(ingredientsText, minCoveragePct)
  ]);

  const combined: DietRecipeResult[] = [];

  for (const result of results) {
    if (result.status === "fulfilled") combined.push(...result.value);
  }

  const map = new Map<string, DietRecipeResult>();

  for (const item of combined) {
    map.set(item.source + "-" + item.id, item);
  }

  return Array.from(map.values()).sort(
    (a, b) => b.recipeCoveragePct - a.recipeCoveragePct || a.source.localeCompare(b.source)
  );
}
