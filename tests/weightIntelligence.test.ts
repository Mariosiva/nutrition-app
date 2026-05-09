import { describe, expect, it } from "vitest";
import {
  calculateActualWeeklyChangeKg,
  calculateWaterRetentionSignal,
  calculateWeightReliability,
  interpretWeightProgress
} from "../src/domain/weightIntelligence";
import type { BodyMeasurement } from "../src/domain/bodyComposition";

function m(day: number, weightKg: number, extra: Partial<BodyMeasurement> = {}): BodyMeasurement {
  return {
    id: String(day),
    date: `2026-05-${String(day).padStart(2, "0")}`,
    weightKg,
    createdAt: "",
    updatedAt: "",
    ...extra
  };
}

describe("weight intelligence", () => {
  it("calcula confiabilidad alta para pesaje controlado", () => {
    const result = calculateWeightReliability(
      m(1, 100, {
        weighedFasted: true,
        weighedAfterBathroom: true,
        weighedSameTime: true,
        sleepHours: 8
      })
    );

    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.level).toBe("high");
  });

  it("detecta señal alta de agua", () => {
    const signal = calculateWaterRetentionSignal([
      m(1, 100),
      m(2, 101.2, {
        highSodiumDay: true,
        highCarbDay: true,
        soreMuscles: true,
        trainingMinutes: 90,
        sleepHours: 5
      })
    ]);

    expect(signal.score).toBeGreaterThanOrEqual(60);
    expect(signal.level).toBe("high");
  });

  it("calcula cambio semanal con 14 registros", () => {
    const data = Array.from({ length: 14 }, (_, index) => m(index + 1, 100 - index * 0.1));
    const change = calculateActualWeeklyChangeKg(data);

    expect(change).toBeLessThan(0);
  });

  it("interpreta progreso y recomienda esperar con pocos datos", () => {
    const analysis = interpretWeightProgress(
      {
        sex: "male",
        ageYears: 30,
        heightCm: 192,
        dailyDeficitKcal: 500,
        targetWeightKg: 95
      },
      [m(1, 100), m(2, 99.8)]
    );

    expect(analysis.recommendation.type).toBe("wait_more_data");
  });
});
