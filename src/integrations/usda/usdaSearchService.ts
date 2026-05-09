import { getApiKeys } from "../../storage/apiKeyVault";
import { searchUsdaFoods } from "./usdaClient";
import { normalizeUsdaQuery } from "./usdaSynonyms";

export async function searchFoodInUsdaFreeText(query: string) {
  const normalized = normalizeUsdaQuery(query);
  const keys = getApiKeys();

  if (!keys.usdaApiKey) {
    throw new Error("Falta configurar la API key de USDA en Ajustes.");
  }

  return searchUsdaFoods({
    query: normalized,
    apiKey: keys.usdaApiKey,
    pageSize: 15
  });
}
