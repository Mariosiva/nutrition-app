import { getApiKeys } from "../../storage/apiKeyVault";

export async function searchEdamamRecipes(query: string): Promise<unknown> {
  const keys = getApiKeys();

  if (!keys.edamamAppId || !keys.edamamAppKey) {
    throw new Error("Faltan configurar Edamam APP_ID y APP_KEY en Ajustes.");
  }

  const url = new URL("https://api.edamam.com/api/recipes/v2");
  url.searchParams.set("type", "public");
  url.searchParams.set("q", query);
  url.searchParams.set("app_id", keys.edamamAppId);
  url.searchParams.set("app_key", keys.edamamAppKey);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("Edamam error: " + response.status);
  }

  return response.json();
}
