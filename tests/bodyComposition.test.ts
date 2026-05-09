import { describe, expect, it } from "vitest";
import { estimateTotalBodyWaterWatson, movingAverage, weightTrendKg } from "../src/domain/bodyComposition";

describe("body composition domain", () => {
  it("estima agua corporal total con Watson", () => {
    const estimate = estimateTotalBodyWaterWatson(
      {
        sex: "male",
        ageYears: 30,
        heightCm: 192
      },
      100
    );

    expect(estimate.tbwLiters).toBeGreaterThan(50);
    expect(estimate.tbwPctOfWeight).toBeGreaterThan(40);
  });

  it("calcula media movil", () => {
    expect(movingAverage([100, 99, 98], 2)).toEqual([null, 99.5, 98.5]);
  });

  it("calcula tendencia de peso", () => {
    const trend = weightTrendKg([
      { id: "1", date: "2026-05-01", weightKg: 100, createdAt: "", updatedAt: "" },
      { id: "2", date: "2026-05-02", weightKg: 99.5, createdAt: "", updatedAt: "" }
    ]);

    expect(trend).toBe(-0.5);
  });
});
