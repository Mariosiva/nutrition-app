export async function searchTheMealDbRecipes(query: string): Promise<unknown> {
  const url = new URL("https://www.themealdb.com/api/json/v1/1/search.php");
  url.searchParams.set("s", query);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("TheMealDB error: " + response.status);
  }

  return response.json();
}
