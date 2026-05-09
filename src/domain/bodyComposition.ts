export type SexForFormula = "male" | "female";

export interface BodyProfile {
  sex: SexForFormula;
  ageYears: number;
  heightCm: number;
  dailyDeficitKcal?: number;
  targetWeightKg?: number;
}

export interface BodyMeasurement {
  id: string;
  date: string;
  weightKg: number;
  waistCm?: number;
  sleepHours?: number;
  hunger1to5?: number;
  energy1to5?: number;
  trainingMinutes?: number;
  trainingType?: string;
  weighedFasted?: boolean;
  weighedAfterBathroom?: boolean;
  weighedSameTime?: boolean;
  highSodiumDay?: boolean;
  highCarbDay?: boolean;
  soreMuscles?: boolean;
  lateMeal?: boolean;
  digestionHeavy?: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TotalBodyWaterEstimate {
  tbwLiters: number;
  tbwPctOfWeight: number;
  fatFreeMassKgApprox: number;
  fatMassKgApprox: number;
  bodyFatPctApprox: number;
  interpretation: string;
}

export function round(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function todayLocalISO(): string {
  return new Date().toLocaleDateString("en-CA");
}

export function estimateTotalBodyWaterWatson(profile: BodyProfile, weightKg: number): TotalBodyWaterEstimate {
  if (!Number.isFinite(weightKg) || weightKg <= 0) throw new Error("Peso inválido.");
  if (!Number.isFinite(profile.heightCm) || profile.heightCm <= 0) throw new Error("Altura inválida.");
  if (!Number.isFinite(profile.ageYears) || profile.ageYears <= 0) throw new Error("Edad inválida.");

  let tbwLiters: number;

  if (profile.sex === "male") {
    tbwLiters = 2.447 - 0.09156 * profile.ageYears + 0.1074 * profile.heightCm + 0.3362 * weightKg;
  } else {
    tbwLiters = -2.097 + 0.1069 * profile.heightCm + 0.2466 * weightKg;
  }

  const tbwPctOfWeight = (tbwLiters / weightKg) * 100;
  const fatFreeMassKgApprox = tbwLiters / 0.732;
  const fatMassKgApprox = Math.max(0, weightKg - fatFreeMassKgApprox);
  const bodyFatPctApprox = (fatMassKgApprox / weightKg) * 100;

  let interpretation = "Estimación aproximada de seguimiento, no diagnóstico.";

  if (tbwPctOfWeight < 45) {
    interpretation = "Agua relativa baja: puede reflejar grasa corporal mayor, deshidratación o error de datos.";
  } else if (tbwPctOfWeight > 70) {
    interpretation = "Agua relativa alta: puede reflejar masa magra alta, retención, hidratación alta o error de datos.";
  }

  return {
    tbwLiters: round(tbwLiters, 1),
    tbwPctOfWeight: round(tbwPctOfWeight, 1),
    fatFreeMassKgApprox: round(fatFreeMassKgApprox, 1),
    fatMassKgApprox: round(fatMassKgApprox, 1),
    bodyFatPctApprox: round(bodyFatPctApprox, 1),
    interpretation
  };
}

export function movingAverage(values: number[], windowSize: number): Array<number | null> {
  return values.map((_, index) => {
    if (index + 1 < windowSize) return null;
    const slice = values.slice(index + 1 - windowSize, index + 1);
    return round(slice.reduce((a, b) => a + b, 0) / slice.length, 2);
  });
}

export function averageWeight(measurements: BodyMeasurement[], days = 7): number | null {
  const recent = [...measurements]
    .filter((m) => Number.isFinite(m.weightKg))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-days);

  if (recent.length === 0) return null;

  return round(recent.reduce((acc, item) => acc + item.weightKg, 0) / recent.length, 2);
}

export function weightTrendKg(measurements: BodyMeasurement[], days = 7): number | null {
  const sorted = [...measurements]
    .filter((m) => Number.isFinite(m.weightKg))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (sorted.length < 2) return null;

  const recent = sorted.slice(-days);
  if (recent.length < 2) return null;

  return round(recent[recent.length - 1].weightKg - recent[0].weightKg, 2);
}

export function estimateWaterNoiseRange(weightKg: number): { lowKg: number; highKg: number; message: string } {
  return {
    lowKg: round(weightKg * 0.005, 1),
    highKg: round(weightKg * 0.02, 1),
    message: "El peso diario puede fluctuar por agua, glucógeno, sodio, digestión y entrenamiento."
  };
}
