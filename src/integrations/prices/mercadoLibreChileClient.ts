import {
  calculatePricePerKg,
  inferPackageGramsFromTitle,
  type OnlinePriceCandidate
} from "../../domain/shoppingList";

interface MercadoLibreSearchItem {
  id: string;
  title: string;
  price: number;
  currency_id: string;
  permalink?: string;
  thumbnail?: string;
}

export async function searchMercadoLibreChilePrices(query: string, limit = 12): Promise<OnlinePriceCandidate[]> {
  const clean = query.trim();
  if (!clean) return [];

  const url = new URL("https://api.mercadolibre.com/sites/MLC/search");
  url.searchParams.set("q", clean);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("sort", "price_asc");

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("No se pudo consultar precio referencial online: " + response.status);
  }

  const json = await response.json();
  const results = Array.isArray(json.results) ? json.results : [];

  return results.map((item: MercadoLibreSearchItem) => {
    const packageGrams = inferPackageGramsFromTitle(item.title);
    const priceClp = Number(item.price ?? 0);

    return {
      id: String(item.id),
      title: String(item.title),
      priceClp,
      currencyId: String(item.currency_id ?? "CLP"),
      source: "mercadolibre_chile",
      url: item.permalink ? String(item.permalink) : undefined,
      imageUrl: item.thumbnail ? String(item.thumbnail) : undefined,
      packageGrams,
      pricePerKgClp: calculatePricePerKg(priceClp, packageGrams),
      observedAt: new Date().toISOString()
    };
  });
}
