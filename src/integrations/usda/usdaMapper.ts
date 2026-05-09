import { FoodSchema, type Food } from "../../contracts/foodContract";

function findNutrient(food: any, names: string[], nutrientNumbers: string[] = []): number {
  const nutrients = food?.foodNutrients ?? [];

  for (const item of nutrients) {
    const name = String(item?.nutrientName ?? item?.nutrient?.name ?? "").toLowerCase();
    const number = String(item?.nutrientNumber ?? item?.nutrient?.number ?? "");

    const matchesName = names.some((target) => name.includes(target.toLowerCase()));
    const matchesNumber = nutrientNumbers.includes(number);

    if (matchesName || matchesNumber) {
      const value = Number(item?.value ?? item?.amount ?? 0);
      return Number.isFinite(value) ? value : 0;
    }
  }

  return 0;
}

export function mapUsdaFoodToInternal(raw: any): Food {
  const now = new Date().toISOString();

  const candidate = {
    id: "usda-" + String(raw?.fdcId),
    name: String(raw?.description ?? "USDA food"),
    brand: raw?.brandOwner ? String(raw.brandOwner) : undefined,
    source: "usda",
    sourceRef: String(raw?.fdcId ?? ""),
    category: "unknown",
    servingBasis: "per_100g",
    rawOrCooked: "unknown",
    nutrientsPer100g: {
      kcal: findNutrient(raw, ["energy"], ["208"]),
      proteinG: findNutrient(raw, ["protein"], ["203"]),
      carbsG: findNutrient(raw, ["carbohydrate"], ["205"]),
      fatG: findNutrient(raw, ["total lipid", "total fat"], ["204"]),
      fiberG: findNutrient(raw, ["fiber"], ["291"]),
      sodiumMg: findNutrient(raw, ["sodium"], ["307"])
    },
    confidence: 0.85,
    createdAt: now,
    updatedAt: now
  };

  return FoodSchema.parse(candidate);
}
