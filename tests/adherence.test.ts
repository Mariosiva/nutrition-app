import { describe, expect, it } from "vitest";
import { evaluateDay } from "../src/domain/adherence";
import { DEFAULT_DAILY_GOALS } from "../src/domain/goals";

describe("adherence", () => {
  it("marca día válido cuando kcal y proteína cumplen", () => {
    const result = evaluateDay({
      kcal: 2150,
      proteinG: 180,
      carbsG: 210,
      fatG: 62,
      fiberG: 20,
      sodiumMg: 1200
    }, DEFAULT_DAILY_GOALS);

    expect(result.status).toBe("in_range");
    expect(result.isValidDay).toBe(true);
  });
});
