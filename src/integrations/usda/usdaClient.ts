export interface UsdaSearchParams {
  query: string;
  apiKey: string;
  pageSize?: number;
}

export async function searchUsdaFoods(params: UsdaSearchParams): Promise<unknown> {
  const url = new URL("https://api.nal.usda.gov/fdc/v1/foods/search");
  url.searchParams.set("api_key", params.apiKey);
  url.searchParams.set("query", params.query);
  url.searchParams.set("pageSize", String(params.pageSize ?? 15));

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("USDA search error: " + response.status);
  }

  return response.json();
}

export async function getUsdaFoodDetails(fdcId: number | string, apiKey: string): Promise<unknown> {
  const url = new URL("https://api.nal.usda.gov/fdc/v1/food/" + String(fdcId));
  url.searchParams.set("api_key", apiKey);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("USDA details error: " + response.status);
  }

  return response.json();
}
