import { describe, expect, it } from "vitest";
import {
  calculatePricePerKg,
  estimateItemCostClp,
  inferPackageGramsFromTitle
} from "../src/domain/shoppingList";

describe("shopping list", () => {
  it("detecta gramos desde titulo", () => {
    expect(inferPackageGramsFromTitle("Arroz grado 1 1 kg")).toBe(1000);
    expect(inferPackageGramsFromTitle("Avena integral 500 g")).toBe(500);
  });

  it("calcula precio por kg", () => {
    expect(calculatePricePerKg(2500, 500)).toBe(5000);
  });

  it("estima costo por paquetes necesarios", () => {
    const cost = estimateItemCostClp({
      id: "1",
      query: "arroz",
      name: "Arroz 1kg",
      neededQty: 2500,
      neededUnit: "g",
      packageGrams: 1000,
      selectedCandidate: {
        id: "x",
        title: "Arroz 1kg",
        priceClp: 1800,
        currencyId: "CLP",
        source: "mercadolibre_chile",
        packageGrams: 1000,
        observedAt: new Date().toISOString()
      },
      createdAt: "",
      updatedAt: ""
    });

    expect(cost).toBe(5400);
  });
});
