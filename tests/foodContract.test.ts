import { describe, expect, it } from "vitest";
import { FoodSchema } from "../src/contracts/foodContract";

describe("food contract", () => {
  it("acepta un alimento válido por 100g", () => {
    const now = new Date().toISOString();

    const food = FoodSchema.parse({
      id: "manual-pollo",
      name: "Trutro de pollo cocido",
      source: "manual",
      category: "protein",
      servingBasis: "per_100g",
      rawOrCooked: "cooked",
      nutrientsPer100g: {
        kcal: 229,
        proteinG: 25,
        carbsG: 0,
        fatG: 14,
        fiberG: 0,
        sodiumMg: 90
      },
      confidence: 0.8,
      createdAt: now,
      updatedAt: now
    });

    expect(food.name).toBe("Trutro de pollo cocido");
  });
});
