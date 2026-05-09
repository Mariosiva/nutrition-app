import { describe, expect, it } from "vitest";
import { mapUsdaFoodToInternal } from "../src/integrations/usda/usdaMapper";

describe("usda mapper", () => {
  it("convierte alimento USDA a contrato interno", () => {
    const raw = {
      fdcId: 123,
      description: "Chicken thigh, raw",
      foodNutrients: [
        { nutrientName: "Energy", nutrientNumber: "208", value: 221 },
        { nutrientName: "Protein", nutrientNumber: "203", value: 17 },
        { nutrientName: "Carbohydrate, by difference", nutrientNumber: "205", value: 0 },
        { nutrientName: "Total lipid (fat)", nutrientNumber: "204", value: 16 }
      ]
    };

    const food = mapUsdaFoodToInternal(raw);

    expect(food.id).toBe("usda-123");
    expect(food.nutrientsPer100g.kcal).toBe(221);
  });
});
