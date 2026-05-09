export async function searchOpenFoodFacts(query: string): Promise<unknown> {
  const url = new URL("https://world.openfoodfacts.org/cgi/search.pl");
  url.searchParams.set("search_terms", query);
  url.searchParams.set("search_simple", "1");
  url.searchParams.set("action", "process");
  url.searchParams.set("json", "1");

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("Open Food Facts error: " + response.status);
  }

  return response.json();
}
