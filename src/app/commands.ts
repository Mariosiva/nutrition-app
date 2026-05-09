import type { Food } from "../contracts/foodContract";
import type { FoodLogEntry } from "../contracts/logContract";

export type AppCommand =
  | { type: "food/add"; food: Food }
  | { type: "log/add"; entry: FoodLogEntry }
  | { type: "route/go"; route: string };
