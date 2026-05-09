import type { BodyMeasurement, BodyProfile } from "./bodyComposition";
import { averageWeight, round, weightTrendKg } from "./bodyComposition";

export type ScoreLevel = "high" | "medium" | "low";
export type WaterSignal = "low" | "moderate" | "high";

export interface WeightReliability {
  score: number;
  level: ScoreLevel;
  reasons: string[];
}

export interface WaterRetentionSignal {
  score: number;
  level: WaterSignal;
  reasons: string[];
}

export interface WeightTrendDeepAnalysis {
  latestWeightKg: number | null;
  average7Kg: number | null;
  average14Kg: number | null;
  trend7Kg: number | null;
  trend14Kg: number | null;
  actualWeeklyChangeKg: number | null;
  waistTrendCm: number | null;
  expectedWeeklyLossKg: number | null;
  differenceVsExpectedKg: number | null;
  reliability: WeightReliability;
  waterSignal: WaterRetentionSignal;
  recommendation: {
    type: string;
    title: string;
    message: string;
    action: string;
  };
  targetPrediction: {
    available: boolean;
    message: string;
    weeksToTarget?: number;
    estimatedDate?: string;
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function sortedMeasurements(measurements: BodyMeasurement[]): BodyMeasurement[] {
  return [...measurements]
    .filter((item) => Number.isFinite(item.weightKg) && item.weightKg > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
}

function avg(values: number[]): number | null {
  if (values.length === 0) return null;
  return round(values.reduce((a, b) => a + b, 0) / values.length, 2);
}

function daysBetween(a: string, b: string): number {
  const ta = new Date(a + "T00:00:00").getTime();
  const tb = new Date(b + "T00:00:00").getTime();
  if (!Number.isFinite(ta) || !Number.isFinite(tb)) return 1;
  return Math.max(1, Math.round((tb - ta) / 86400000));
}

export function calculateWeightReliability(latest?: BodyMeasurement): WeightReliability {
  if (!latest) {
    return { score: 0, level: "low", reasons: ["Sin registro de peso."] };
  }

  let score = 65;
  const reasons: string[] = [];

  if (latest.weighedFasted) {
    score += 10;
    reasons.push("Pesaje en ayunas.");
  } else {
    score -= 8;
    reasons.push("No marcaste ayunas.");
  }

  if (latest.weighedAfterBathroom) {
    score += 10;
    reasons.push("Pesaje después de baño.");
  } else {
    score -= 6;
    reasons.push("No marcaste baño previo.");
  }

  if (latest.weighedSameTime) {
    score += 8;
    reasons.push("Hora comparable.");
  } else {
    score -= 8;
    reasons.push("Hora posiblemente no comparable.");
  }

  if (latest.sleepHours !== undefined && latest.sleepHours < 6) {
    score -= 10;
    reasons.push("Sueño bajo.");
  }

  if ((latest.trainingMinutes ?? 0) >= 75) {
    score -= 8;
    reasons.push("Entrenamiento alto puede generar retención.");
  }

  if (latest.highSodiumDay) {
    score -= 12;
    reasons.push("Sodio alto.");
  }

  if (latest.highCarbDay) {
    score -= 10;
    reasons.push("Carbohidratos altos.");
  }

  if (latest.soreMuscles) {
    score -= 10;
    reasons.push("Dolor muscular.");
  }

  if (latest.lateMeal) {
    score -= 8;
    reasons.push("Comida tarde.");
  }

  if (latest.digestionHeavy) {
    score -= 8;
    reasons.push("Digestión pesada.");
  }

  score = clamp(Math.round(score), 0, 100);

  return {
    score,
    level: score >= 75 ? "high" : score >= 50 ? "medium" : "low",
    reasons
  };
}

export function calculateWaistTrendCm(measurements: BodyMeasurement[], days = 14): number | null {
  const sorted = sortedMeasurements(measurements)
    .filter((item) => Number.isFinite(item.waistCm))
    .slice(-days);

  if (sorted.length < 2) return null;

  return round((sorted[sorted.length - 1].waistCm ?? 0) - (sorted[0].waistCm ?? 0), 1);
}

export function calculateWaterRetentionSignal(measurements: BodyMeasurement[]): WaterRetentionSignal {
  const sorted = sortedMeasurements(measurements);
  const latest = sorted[sorted.length - 1];

  if (!latest) return { score: 0, level: "low", reasons: ["Sin registro suficiente."] };

  let score = 0;
  const reasons: string[] = [];

  if (latest.highSodiumDay) {
    score += 25;
    reasons.push("Sodio alto.");
  }

  if (latest.highCarbDay) {
    score += 20;
    reasons.push("Carbohidratos altos.");
  }

  if (latest.soreMuscles) {
    score += 20;
    reasons.push("Dolor muscular.");
  }

  if ((latest.trainingMinutes ?? 0) >= 75) {
    score += 15;
    reasons.push("Entrenamiento alto reciente.");
  }

  if (latest.sleepHours !== undefined && latest.sleepHours < 6) {
    score += 15;
    reasons.push("Sueño bajo.");
  }

  if (latest.lateMeal) {
    score += 10;
    reasons.push("Comida tarde.");
  }

  if (latest.digestionHeavy) {
    score += 10;
    reasons.push("Digestión pesada.");
  }

  if (sorted.length >= 2) {
    const prev = sorted[sorted.length - 2];
    const jumpPct = (latest.weightKg - prev.weightKg) / prev.weightKg;
    if (jumpPct >= 0.0075) {
      score += 20;
      reasons.push("Subida diaria rápida: compatible con agua/contenido digestivo.");
    }
  }

  const waistTrend = calculateWaistTrendCm(sorted, 14);
  const trend7 = weightTrendKg(sorted, 7);

  if (trend7 !== null && trend7 > 0 && waistTrend !== null && waistTrend <= 0) {
    score += 15;
    reasons.push("Peso sube pero cintura no sube: posible agua/glucógeno.");
  }

  score = clamp(Math.round(score), 0, 100);

  return {
    score,
    level: score >= 60 ? "high" : score >= 30 ? "moderate" : "low",
    reasons: reasons.length ? reasons : ["No hay señales fuertes de retención."]
  };
}

export function calculateActualWeeklyChangeKg(measurements: BodyMeasurement[]): number | null {
  const sorted = sortedMeasurements(measurements);
  if (sorted.length < 2) return null;

  if (sorted.length >= 14) {
    const recent14 = sorted.slice(-14);
    const first7 = avg(recent14.slice(0, 7).map((item) => item.weightKg));
    const last7 = avg(recent14.slice(-7).map((item) => item.weightKg));
    if (first7 === null || last7 === null) return null;
    return round(last7 - first7, 2);
  }

  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const days = daysBetween(first.date, last.date);
  return round(((last.weightKg - first.weightKg) / days) * 7, 2);
}

export function calculateExpectedWeeklyLossKg(profile: BodyProfile): number | null {
  const deficit = profile.dailyDeficitKcal;
  if (!deficit || !Number.isFinite(deficit) || deficit <= 0) return null;
  return round((deficit * 7) / 7700, 2);
}

function predictTargetDate(
  measurements: BodyMeasurement[],
  profile: BodyProfile,
  actualWeeklyChangeKg: number | null
): WeightTrendDeepAnalysis["targetPrediction"] {
  const sorted = sortedMeasurements(measurements);
  const latest = sorted[sorted.length - 1];

  if (!latest || !profile.targetWeightKg || !actualWeeklyChangeKg || actualWeeklyChangeKg === 0) {
    return { available: false, message: "Predicción no disponible: falta objetivo o tendencia suficiente." };
  }

  const distance = latest.weightKg - profile.targetWeightKg;

  if (distance <= 0) {
    return { available: true, message: "Ya estás en o por debajo del peso objetivo." };
  }

  if (actualWeeklyChangeKg >= 0) {
    return { available: false, message: "No se puede proyectar llegada: la tendencia actual no baja." };
  }

  const weeksToTarget = round(distance / Math.abs(actualWeeklyChangeKg), 1);

  if (weeksToTarget > 104) {
    return { available: false, message: "Predicción demasiado lejana o inestable." };
  }

  const date = new Date();
  date.setDate(date.getDate() + Math.round(weeksToTarget * 7));

  return {
    available: true,
    message: `Al ritmo actual, podrías llegar al objetivo en aproximadamente ${weeksToTarget} semanas.`,
    weeksToTarget,
    estimatedDate: date.toLocaleDateString("es-CL")
  };
}

export function interpretWeightProgress(profile: BodyProfile, measurements: BodyMeasurement[]): WeightTrendDeepAnalysis {
  const sorted = sortedMeasurements(measurements);
  const latest = sorted[sorted.length - 1];

  const average7Kg = averageWeight(sorted, 7);
  const average14Kg = averageWeight(sorted, 14);
  const trend7Kg = weightTrendKg(sorted, 7);
  const trend14Kg = weightTrendKg(sorted, 14);
  const actualWeeklyChangeKg = calculateActualWeeklyChangeKg(sorted);
  const waistTrendCm = calculateWaistTrendCm(sorted, 14);
  const expectedWeeklyLossKg = calculateExpectedWeeklyLossKg(profile);
  const differenceVsExpectedKg =
    actualWeeklyChangeKg !== null && expectedWeeklyLossKg !== null
      ? round(actualWeeklyChangeKg + expectedWeeklyLossKg, 2)
      : null;

  const reliability = calculateWeightReliability(latest);
  const waterSignal = calculateWaterRetentionSignal(sorted);

  let recommendation = {
    type: "keep",
    title: "Mantener estrategia",
    message: "La lectura semanal no justifica cambios agresivos.",
    action: "Sigue con el plan y evalúa con promedio de 7-14 días."
  };

  if (sorted.length < 7) {
    recommendation = {
      type: "wait_more_data",
      title: "Seguir registrando",
      message: "Aún no hay suficientes datos para interpretar tendencia semanal.",
      action: "Registra al menos 7 días de peso y condiciones de pesaje."
    };
  } else if (reliability.level === "low" || waterSignal.level === "high") {
    recommendation = {
      type: "wait_water_noise",
      title: "No ajustar todavía",
      message: "El peso actual parece tener ruido por agua, digestión, sueño, sodio o entrenamiento.",
      action: "Espera 3-4 registros comparables antes de cambiar calorías."
    };
  } else if (actualWeeklyChangeKg !== null && actualWeeklyChangeKg <= -1.2) {
    recommendation = {
      type: "adjust_up_carefully",
      title: "Bajada rápida",
      message: "La tendencia baja rápido. Puede ser déficit agresivo o pérdida de agua.",
      action: "Revisa energía, hambre y rendimiento. Considera subir 100-150 kcal si hay fatiga."
    };
  } else if (
    expectedWeeklyLossKg !== null &&
    actualWeeklyChangeKg !== null &&
    differenceVsExpectedKg !== null &&
    differenceVsExpectedKg > 0.35 &&
    waterSignal.level === "low"
  ) {
    recommendation = {
      type: "review_adherence",
      title: "Baja menos de lo esperado",
      message: "La tendencia real está por encima de lo esperado y no hay señal fuerte de agua.",
      action: "Antes de bajar calorías, revisa registro real, porciones, fines de semana y compras."
    };
  }

  return {
    latestWeightKg: latest?.weightKg ?? null,
    average7Kg,
    average14Kg,
    trend7Kg,
    trend14Kg,
    actualWeeklyChangeKg,
    waistTrendCm,
    expectedWeeklyLossKg,
    differenceVsExpectedKg,
    reliability,
    waterSignal,
    recommendation,
    targetPrediction: predictTargetDate(sorted, profile, actualWeeklyChangeKg)
  };
}
