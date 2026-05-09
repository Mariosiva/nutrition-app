import { createDefaultMealPlan, type MealPlan, type MealPlanItem } from "../domain/mealPlan";

const ACTIVE_PLAN_KEY = "nutritrack_active_meal_plan_v1";
const PLAN_HISTORY_KEY = "nutritrack_meal_plan_history_v1";

export function getActiveMealPlan(): MealPlan {
  try {
    const raw = window.localStorage.getItem(ACTIVE_PLAN_KEY);
    if (!raw) return createDefaultMealPlan();

    const parsed = JSON.parse(raw) as MealPlan;

    return {
      ...createDefaultMealPlan(),
      ...parsed,
      items: Array.isArray(parsed.items) ? parsed.items : []
    };
  } catch {
    return createDefaultMealPlan();
  }
}

export function saveActiveMealPlan(plan: MealPlan): void {
  window.localStorage.setItem(ACTIVE_PLAN_KEY, JSON.stringify({ ...plan, updatedAt: new Date().toISOString() }));
}

export function updateMealPlanMeta(name: string, durationDays: 7 | 14): MealPlan {
  const plan = getActiveMealPlan();

  const updated: MealPlan = {
    ...plan,
    name: name.trim() || plan.name,
    durationDays,
    updatedAt: new Date().toISOString()
  };

  saveActiveMealPlan(updated);
  return updated;
}

export function addMealPlanItem(input: Omit<MealPlanItem, "id" | "createdAt" | "updatedAt">): MealPlanItem {
  const now = new Date().toISOString();
  const plan = getActiveMealPlan();

  const item: MealPlanItem = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now
  };

  plan.items.push(item);
  saveActiveMealPlan(plan);

  return item;
}

export function deleteMealPlanItem(id: string): void {
  const plan = getActiveMealPlan();
  plan.items = plan.items.filter((item) => item.id !== id);
  saveActiveMealPlan(plan);
}

export function clearActiveMealPlanItems(): void {
  const plan = getActiveMealPlan();
  plan.items = [];
  saveActiveMealPlan(plan);
}

export function getMealPlanHistory(): MealPlan[] {
  try {
    const raw = window.localStorage.getItem(PLAN_HISTORY_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed;
  } catch {
    return [];
  }
}

export function saveMealPlanHistory(history: MealPlan[]): void {
  window.localStorage.setItem(PLAN_HISTORY_KEY, JSON.stringify(history.slice(0, 30)));
}

export function archiveActiveMealPlan(): MealPlan {
  const active = getActiveMealPlan();
  const history = getMealPlanHistory();

  const archived: MealPlan = {
    ...active,
    id: crypto.randomUUID(),
    updatedAt: new Date().toISOString()
  };

  saveMealPlanHistory([archived, ...history]);
  return archived;
}

export function restoreMealPlanState(activePlan: MealPlan, history: MealPlan[]): void {
  saveActiveMealPlan(activePlan);
  saveMealPlanHistory(history);
}
