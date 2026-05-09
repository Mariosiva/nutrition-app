import type { NutritionTotals } from "./nutrition";
import type { DailyGoals } from "./goals";

export type DayStatus =
  | "in_range"
  | "missing_protein"
  | "too_low"
  | "exceeded"
  | "incomplete";

export interface DayEvaluation {
  status: DayStatus;
  kcalDelta: number;
  proteinDelta: number;
  isValidDay: boolean;
  message: string;
}

export function evaluateDay(total: NutritionTotals, goals: DailyGoals): DayEvaluation {
  const lower = goals.kcal - goals.kcalLowerTolerance;
  const upper = goals.kcal + goals.kcalUpperTolerance;

  const kcalDelta = Math.round(total.kcal - goals.kcal);
  const proteinDelta = Math.round(total.proteinG - goals.proteinG);

  if (total.kcal <= 0) {
    return {
      status: "incomplete",
      kcalDelta,
      proteinDelta,
      isValidDay: false,
      message: "Día incompleto: faltan registros."
    };
  }

  if (total.kcal < lower) {
    return {
      status: "too_low",
      kcalDelta,
      proteinDelta,
      isValidDay: false,
      message: "Calorías demasiado bajas: riesgo de hambre o abandono."
    };
  }

  if (total.kcal > upper) {
    return {
      status: "exceeded",
      kcalDelta,
      proteinDelta,
      isValidDay: false,
      message: "Día excedido: revisar promedio semanal."
    };
  }

  if (total.proteinG < goals.proteinG) {
    return {
      status: "missing_protein",
      kcalDelta,
      proteinDelta,
      isValidDay: false,
      message: "Calorías en rango, pero falta proteína."
    };
  }

  return {
    status: "in_range",
    kcalDelta,
    proteinDelta,
    isValidDay: true,
    message: "Día válido: calorías y proteína en rango."
  };
}
