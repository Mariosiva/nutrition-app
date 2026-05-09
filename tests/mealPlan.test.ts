import { describe, expect, it } from "vitest";
import { calculatePlanLine, summarizeMealPlanPurchases, type MealPlan } from "../src/domain/mealPlan";

describe("meal plan purchase calculator", () => {
  it("calcula compra exacta desde gramos planificados", () => {
    const line = calculatePlanLine({
      id: "1",
      name: "pollo cocido",
      plannedQtyPerUse: 300,
      plannedUnit: "g",
      usesInPlan: 7,
      purchaseName: "pollo crudo",
      purchaseFactor: 1.3,
      packageSize: 1000,
      priceReferenceClp: 3000,
      priceBasis: "kg",
      createdAt: "",
      updatedAt: ""
    });

    expect(line.plannedBaseQty).toBe(2100);
    expect(line.purchaseRequiredBaseQty).toBe(2730);
    expect(line.buyBaseQty).toBe(3000);
    expect(line.estimatedCostClp).toBe(9000);
  });

  it("resume costo de plan", () => {
    const plan: MealPlan = {
      id: "p1",
      name: "Plan test",
      durationDays: 7,
      createdAt: "",
      updatedAt: "",
      items: [
        {
          id: "1",
          name: "avena",
          plannedQtyPerUse: 80,
          plannedUnit: "g",
          usesInPlan: 7,
          purchaseName: "avena",
          purchaseFactor: 1,
          packageSize: 1000,
          priceReferenceClp: 1800,
          priceBasis: "kg",
          createdAt: "",
          updatedAt: ""
        }
      ]
    };

    const summary = summarizeMealPlanPurchases(plan);

    expect(summary.totalEstimatedClp).toBe(1800);
    expect(summary.costPerDayClp).toBe(257);
  });
});
