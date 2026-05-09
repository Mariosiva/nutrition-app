import { db } from "./db";
import { getBodyMeasurements, getBodyProfile, saveBodyMeasurements, saveBodyProfile } from "./bodyMetricsStore";
import {
  getSavedPriceCandidates,
  getShoppingPlanItems,
  saveSavedPriceCandidates,
  saveShoppingPlanItems
} from "./shoppingStore";
import {
  getActiveMealPlan,
  getMealPlanHistory,
  restoreMealPlanState
} from "./mealPlanStore";
import type { BodyMeasurement, BodyProfile } from "../domain/bodyComposition";
import type { Food } from "../contracts/foodContract";
import type { FoodLogEntry } from "../contracts/logContract";
import type { Recipe } from "../contracts/recipeContract";
import type { UserSettings } from "../contracts/userSettingsContract";
import type { OnlinePriceCandidate, ShoppingPlanItem } from "../domain/shoppingList";
import type { MealPlan } from "../domain/mealPlan";

export interface CloudBackupSnapshot {
  app: "NutriTrack Sergio";
  schemaVersion: 1;
  exportedAt: string;
  note: string;
  data: {
    foods: Food[];
    logs: FoodLogEntry[];
    recipes: Recipe[];
    settings: UserSettings[];
    bodyProfile: BodyProfile;
    bodyMeasurements: BodyMeasurement[];
    shoppingPlanItems: ShoppingPlanItem[];
    savedPriceCandidates: OnlinePriceCandidate[];
    activeMealPlan: MealPlan;
    mealPlanHistory: MealPlan[];
  };
}

export async function createCloudBackupSnapshot(): Promise<CloudBackupSnapshot> {
  return {
    app: "NutriTrack Sergio",
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    note: "Backup sincronizado con Google Drive. No incluye API keys por seguridad.",
    data: {
      foods: await db.foods.toArray(),
      logs: await db.logs.toArray(),
      recipes: await db.recipes.toArray(),
      settings: await db.settings.toArray(),
      bodyProfile: getBodyProfile(),
      bodyMeasurements: getBodyMeasurements(),
      shoppingPlanItems: getShoppingPlanItems(),
      savedPriceCandidates: getSavedPriceCandidates(),
      activeMealPlan: getActiveMealPlan(),
      mealPlanHistory: getMealPlanHistory()
    }
  };
}

export async function restoreCloudBackupSnapshot(snapshot: CloudBackupSnapshot): Promise<void> {
  if (!snapshot || snapshot.app !== "NutriTrack Sergio") {
    throw new Error("Backup inválido: no pertenece a NutriTrack Sergio.");
  }

  if (snapshot.schemaVersion !== 1) {
    throw new Error("Versión de backup no soportada.");
  }

  const foods = Array.isArray(snapshot.data.foods) ? snapshot.data.foods : [];
  const logs = Array.isArray(snapshot.data.logs) ? snapshot.data.logs : [];
  const recipes = Array.isArray(snapshot.data.recipes) ? snapshot.data.recipes : [];
  const settings = Array.isArray(snapshot.data.settings) ? snapshot.data.settings : [];

  await db.transaction("rw", db.foods, db.logs, db.recipes, db.settings, async () => {
    await db.foods.clear();
    await db.logs.clear();
    await db.recipes.clear();
    await db.settings.clear();

    if (foods.length) await db.foods.bulkPut(foods);
    if (logs.length) await db.logs.bulkPut(logs);
    if (recipes.length) await db.recipes.bulkPut(recipes);
    if (settings.length) await db.settings.bulkPut(settings);
  });

  if (snapshot.data.bodyProfile) saveBodyProfile(snapshot.data.bodyProfile);
  if (Array.isArray(snapshot.data.bodyMeasurements)) saveBodyMeasurements(snapshot.data.bodyMeasurements);
  if (Array.isArray(snapshot.data.shoppingPlanItems)) saveShoppingPlanItems(snapshot.data.shoppingPlanItems);
  if (Array.isArray(snapshot.data.savedPriceCandidates)) saveSavedPriceCandidates(snapshot.data.savedPriceCandidates);

  if (snapshot.data.activeMealPlan) {
    restoreMealPlanState(
      snapshot.data.activeMealPlan,
      Array.isArray(snapshot.data.mealPlanHistory) ? snapshot.data.mealPlanHistory : []
    );
  }
}
