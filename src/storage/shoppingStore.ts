import type { OnlinePriceCandidate, ShoppingPlanItem } from "../domain/shoppingList";

const PLAN_KEY = "nutritrack_shopping_plan_v1";
const PRICE_CACHE_KEY = "nutritrack_price_candidates_v1";

export function getShoppingPlanItems(): ShoppingPlanItem[] {
  try {
    const raw = window.localStorage.getItem(PLAN_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed;
  } catch {
    return [];
  }
}

export function saveShoppingPlanItems(items: ShoppingPlanItem[]): void {
  window.localStorage.setItem(PLAN_KEY, JSON.stringify(items));
}

export function addShoppingPlanItem(input: Omit<ShoppingPlanItem, "id" | "createdAt" | "updatedAt">): ShoppingPlanItem {
  const now = new Date().toISOString();
  const items = getShoppingPlanItems();

  const item: ShoppingPlanItem = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now
  };

  items.push(item);
  saveShoppingPlanItems(items);

  return item;
}

export function deleteShoppingPlanItem(id: string): void {
  saveShoppingPlanItems(getShoppingPlanItems().filter((item) => item.id !== id));
}

export function clearShoppingPlan(): void {
  saveShoppingPlanItems([]);
}

export function getSavedPriceCandidates(): OnlinePriceCandidate[] {
  try {
    const raw = window.localStorage.getItem(PRICE_CACHE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed;
  } catch {
    return [];
  }
}

export function saveSavedPriceCandidates(candidates: OnlinePriceCandidate[]): void {
  window.localStorage.setItem(PRICE_CACHE_KEY, JSON.stringify(candidates.slice(0, 300)));
}

export function rememberPriceCandidates(candidates: OnlinePriceCandidate[]): void {
  const existing = getSavedPriceCandidates();
  const map = new Map<string, OnlinePriceCandidate>();

  for (const item of existing) map.set(item.source + "-" + item.id, item);
  for (const item of candidates) map.set(item.source + "-" + item.id, item);

  saveSavedPriceCandidates(Array.from(map.values()));
}
