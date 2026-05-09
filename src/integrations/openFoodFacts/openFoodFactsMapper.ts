import { FoodSchema, type Food } from "../../contracts/foodContract";

export function mapOpenFoodFactsProductToInternal(product: any): Food {
  const now = new Date().toISOString();
  const n = product?.nutriments ?? {};

  return FoodSchema.parse({
    id: "off-" + String(product?.code ?? crypto.randomUUID()),
    name: String(product?.product_name ?? "Open Food Facts product"),
    brand: product?.brands ? String(product.brands) : undefined,
    source: "open_food_facts",
    sourceRef: String(product?.code ?? ""),
    category: "processed",
    servingBasis: "per_100g",
    rawOrCooked: "unknown",
    nutrientsPer100g: {
      kcal: Number(n["energy-kcal_100g"] ?? 0),
      proteinG: Number(n.proteins_100g ?? 0),
      carbsG: Number(n.carbohydrates_100g ?? 0),
      fatG: Number(n.fat_100g ?? 0),
      fiberG: Number(n.fiber_100g ?? 0),
      sodiumMg: Number(n.sodium_100g ?? 0) * 1000
    },
    confidence: 0.7,
    createdAt: now,
    updatedAt: now
  });
}
