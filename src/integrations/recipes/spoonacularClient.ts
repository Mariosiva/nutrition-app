import { getApiKeys } from "../../storage/apiKeyVault";

export async function searchSpoonacularRecipes(query: string): Promise<unknown> {
  const keys = getApiKeys();

  if (!keys.spoonacularApiKey) {
    throw new Error("Falta configurar la API key de Spoonacular en Ajustes.");
  }

  const url = new URL("https://api.spoonacular.com/recipes/complexSearch");
  url.searchParams.set("apiKey", keys.spoonacularApiKey);
  url.searchParams.set("query", query);
  url.searchParams.set("number", "10");
  url.searchParams.set("addRecipeNutrition", "true");

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("Spoonacular error: " + response.status);
  }

  return response.json();
}
