import type { BodyMeasurement, BodyProfile, SexForFormula } from "../domain/bodyComposition";
import { todayLocalISO } from "../domain/bodyComposition";

const MEASUREMENTS_KEY = "nutritrack_body_measurements_v1";
const PROFILE_KEY = "nutritrack_body_profile_v1";

const DEFAULT_PROFILE: BodyProfile = {
  sex: "male",
  ageYears: 30,
  heightCm: 192,
  dailyDeficitKcal: 0,
  targetWeightKg: undefined
};

function bool(value: unknown): boolean | undefined {
  if (value === true) return true;
  if (value === false) return false;
  return undefined;
}

function optionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

export function getBodyProfile(): BodyProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };

    const parsed = JSON.parse(raw) as Partial<BodyProfile>;

    return {
      sex: parsed.sex === "female" ? "female" : "male",
      ageYears: Number(parsed.ageYears ?? DEFAULT_PROFILE.ageYears),
      heightCm: Number(parsed.heightCm ?? DEFAULT_PROFILE.heightCm),
      dailyDeficitKcal: optionalNumber(parsed.dailyDeficitKcal) ?? 0,
      targetWeightKg: optionalNumber(parsed.targetWeightKg)
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveBodyProfile(profile: BodyProfile): void {
  const clean: BodyProfile = {
    sex: profile.sex as SexForFormula,
    ageYears: Number(profile.ageYears),
    heightCm: Number(profile.heightCm),
    dailyDeficitKcal: optionalNumber(profile.dailyDeficitKcal) ?? 0,
    targetWeightKg: optionalNumber(profile.targetWeightKg)
  };

  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(clean));
}

export function getBodyMeasurements(): BodyMeasurement[] {
  try {
    const raw = window.localStorage.getItem(MEASUREMENTS_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item && Number.isFinite(Number(item.weightKg)))
      .map((item) => ({
        id: String(item.id ?? crypto.randomUUID()),
        date: String(item.date ?? todayLocalISO()),
        weightKg: Number(item.weightKg),
        waistCm: optionalNumber(item.waistCm),
        sleepHours: optionalNumber(item.sleepHours),
        hunger1to5: optionalNumber(item.hunger1to5),
        energy1to5: optionalNumber(item.energy1to5),
        trainingMinutes: optionalNumber(item.trainingMinutes),
        trainingType: item.trainingType ? String(item.trainingType) : undefined,
        weighedFasted: bool(item.weighedFasted),
        weighedAfterBathroom: bool(item.weighedAfterBathroom),
        weighedSameTime: bool(item.weighedSameTime),
        highSodiumDay: bool(item.highSodiumDay),
        highCarbDay: bool(item.highCarbDay),
        soreMuscles: bool(item.soreMuscles),
        lateMeal: bool(item.lateMeal),
        digestionHeavy: bool(item.digestionHeavy),
        notes: item.notes ? String(item.notes) : undefined,
        createdAt: String(item.createdAt ?? new Date().toISOString()),
        updatedAt: String(item.updatedAt ?? new Date().toISOString())
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch {
    return [];
  }
}

export function saveBodyMeasurements(measurements: BodyMeasurement[]): void {
  const sorted = [...measurements].sort((a, b) => a.date.localeCompare(b.date));
  window.localStorage.setItem(MEASUREMENTS_KEY, JSON.stringify(sorted));
}

export function upsertBodyMeasurement(input: Omit<BodyMeasurement, "id" | "createdAt" | "updatedAt">): BodyMeasurement {
  const now = new Date().toISOString();
  const measurements = getBodyMeasurements();

  const existingIndex = measurements.findIndex((item) => item.date === input.date);

  if (existingIndex >= 0) {
    const updated: BodyMeasurement = {
      ...measurements[existingIndex],
      ...input,
      updatedAt: now
    };

    measurements[existingIndex] = updated;
    saveBodyMeasurements(measurements);
    return updated;
  }

  const created: BodyMeasurement = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now
  };

  measurements.push(created);
  saveBodyMeasurements(measurements);
  return created;
}

export function deleteBodyMeasurement(id: string): void {
  saveBodyMeasurements(getBodyMeasurements().filter((item) => item.id !== id));
}
