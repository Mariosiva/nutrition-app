import Dexie, { type Table } from "dexie";
import type { Food } from "../contracts/foodContract";
import type { FoodLogEntry } from "../contracts/logContract";
import type { Recipe } from "../contracts/recipeContract";
import type { UserSettings } from "../contracts/userSettingsContract";

export class NutritionDatabase extends Dexie {
  foods!: Table<Food, string>;
  logs!: Table<FoodLogEntry, string>;
  recipes!: Table<Recipe, string>;
  settings!: Table<UserSettings, string>;

  constructor() {
    super("nutrition_app_db");

    this.version(1).stores({
      foods: "id, name, source, category, updatedAt",
      logs: "id, date, meal, foodId, updatedAt",
      recipes: "id, name, source, updatedAt",
      settings: "id"
    });
  }
}

export const db = new NutritionDatabase();
