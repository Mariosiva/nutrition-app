import { describe, expect, it } from "vitest";
import { macroKcal, scaleNutrients, sumNutrients } from "../src/domain/nutrition";

describe("nutrition domain", () => {
  it("calcula kcal teóricas desde macros", () => {
    expect(macroKcal(180, 210, 62)).toBe(2118);
  });

  it("escala nutrientes por gramos", () => {
    const result = scaleNutrients({
      kcal: 200,
      proteinG: 20,
      carbsG: 10,
      fatG: 8,
      fiberG: 1,
      sodiumMg: 100
    }, 250);

    expect(result.kcal).toBe(500);
    expect(result.proteinG).toBe(50);
  });

  it("suma nutrientes", () => {
    const total = sumNutrients([
      { kcal: 100, proteinG: 10, carbsG: 5, fatG: 2, fiberG: 1, sodiumMg: 10 },
      { kcal: 200, proteinG: 20, carbsG: 15, fatG: 4, fiberG: 2, sodiumMg: 20 }
    ]);

    expect(total.kcal).toBe(300);
    expect(total.proteinG).toBe(30);
  });
});
