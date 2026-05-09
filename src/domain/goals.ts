import { APP_CONFIG } from "../app/config";

export interface DailyGoals {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  kcalLowerTolerance: number;
  kcalUpperTolerance: number;
}

export const DEFAULT_DAILY_GOALS: DailyGoals = {
  kcal: APP_CONFIG.defaultDailyKcal,
  proteinG: APP_CONFIG.defaultProteinGoalG,
  carbsG: APP_CONFIG.defaultCarbsGoalG,
  fatG: APP_CONFIG.defaultFatGoalG,
  kcalLowerTolerance: APP_CONFIG.kcalLowerTolerance,
  kcalUpperTolerance: APP_CONFIG.kcalUpperTolerance
};
