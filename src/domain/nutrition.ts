import type { NutritionPer100g } from "../contracts/foodContract";

export interface NutritionTotals {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sodiumMg: number;
}

export function roundNutrient(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function scaleNutrients(per100g: NutritionPer100g, grams: number): NutritionTotals {
  if (!Number.isFinite(grams) || grams < 0) {
    throw new Error("grams debe ser un número >= 0");
  }

  const factor = grams / 100;

  return {
    kcal: roundNutrient(per100g.kcal * factor),
    proteinG: roundNutrient(per100g.proteinG * factor),
    carbsG: roundNutrient(per100g.carbsG * factor),
    fatG: roundNutrient(per100g.fatG * factor),
    fiberG: roundNutrient((per100g.fiberG ?? 0) * factor),
    sodiumMg: roundNutrient((per100g.sodiumMg ?? 0) * factor)
  };
}

export function sumNutrients(items: NutritionTotals[]): NutritionTotals {
  return items.reduce<NutritionTotals>(
    (acc, item) => ({
      kcal: roundNutrient(acc.kcal + item.kcal),
      proteinG: roundNutrient(acc.proteinG + item.proteinG),
      carbsG: roundNutrient(acc.carbsG + item.carbsG),
      fatG: roundNutrient(acc.fatG + item.fatG),
      fiberG: roundNutrient(acc.fiberG + item.fiberG),
      sodiumMg: roundNutrient(acc.sodiumMg + item.sodiumMg)
    }),
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, sodiumMg: 0 }
  );
}

export function macroKcal(proteinG: number, carbsG: number, fatG: number): number {
  return roundNutrient(proteinG * 4 + carbsG * 4 + fatG * 9);
}

export function macroEnergyDifference(total: NutritionTotals): number {
  return roundNutrient(total.kcal - macroKcal(total.proteinG, total.carbsG, total.fatG));
}
