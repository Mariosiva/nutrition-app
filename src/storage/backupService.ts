import { db } from "./db";

export async function exportBackup() {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    foods: await db.foods.toArray(),
    logs: await db.logs.toArray(),
    recipes: await db.recipes.toArray(),
    settings: await db.settings.toArray()
  };
}
