import { formatClp } from "./shoppingList";

export type PlanUnit = "g" | "kg" | "unit";
export type PriceBasis = "kg" | "unit" | "package";

export interface MealPlanItem {
  id: string;
  name: string;
  plannedQtyPerUse: number;
  plannedUnit: PlanUnit;
  usesInPlan: number;
  purchaseName: string;
  purchaseFactor: number;
  packageSize?: number;
  priceReferenceClp?: number;
  priceBasis: PriceBasis;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MealPlan {
  id: string;
  name: string;
  durationDays: 7 | 14;
  items: MealPlanItem[];
  createdAt: string;
  updatedAt: string;
}

export interface MealPlanPurchaseLine {
  itemId: string;
  name: string;
  purchaseName: string;
  plannedTotalDisplay: string;
  purchaseRequiredDisplay: string;
  buyDisplay: string;
  plannedBaseQty: number;
  purchaseRequiredBaseQty: number;
  buyBaseQty: number;
  leftoverBaseQty: number;
  unit: PlanUnit;
  packagesNeeded?: number;
  estimatedCostClp: number;
  warning?: string;
}

export interface MealPlanPurchaseSummary {
  lines: MealPlanPurchaseLine[];
  totalEstimatedClp: number;
  costPerDayClp: number;
  itemsWithoutPrice: number;
  warnings: string[];
}

function round(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function toBaseQty(qty: number, unit: PlanUnit): number {
  if (!Number.isFinite(qty) || qty <= 0) return 0;
  if (unit === "kg") return qty * 1000;
  return qty;
}

export function fromBaseDisplay(qty: number, unit: PlanUnit): string {
  if (unit === "unit") return `${round(qty, 0)} un`;
  if (qty >= 1000) return `${round(qty / 1000, 2)} kg`;
  return `${round(qty, 0)} g`;
}

export function calculatePlanLine(item: MealPlanItem): MealPlanPurchaseLine {
  const plannedBaseQty = toBaseQty(item.plannedQtyPerUse, item.plannedUnit) * item.usesInPlan;
  const factor = Number.isFinite(item.purchaseFactor) && item.purchaseFactor > 0 ? item.purchaseFactor : 1;
  const purchaseRequiredBaseQty = plannedBaseQty * factor;

  let buyBaseQty = purchaseRequiredBaseQty;
  let packagesNeeded: number | undefined;

  if (item.packageSize && item.packageSize > 0) {
    packagesNeeded = Math.ceil(purchaseRequiredBaseQty / item.packageSize);
    buyBaseQty = packagesNeeded * item.packageSize;
  }

  const leftoverBaseQty = Math.max(0, buyBaseQty - purchaseRequiredBaseQty);
  let estimatedCostClp = 0;

  if (item.priceReferenceClp && item.priceReferenceClp > 0) {
    if (item.priceBasis === "kg") {
      estimatedCostClp = item.plannedUnit === "unit"
        ? item.priceReferenceClp * buyBaseQty
        : item.priceReferenceClp * (buyBaseQty / 1000);
    }

    if (item.priceBasis === "unit") estimatedCostClp = item.priceReferenceClp * buyBaseQty;

    if (item.priceBasis === "package") {
      estimatedCostClp = packagesNeeded !== undefined
        ? item.priceReferenceClp * packagesNeeded
        : item.priceReferenceClp;
    }
  }

  let warning: string | undefined;

  if (!item.priceReferenceClp || item.priceReferenceClp <= 0) {
    warning = "Sin precio de referencia.";
  } else if (leftoverBaseQty > 0) {
    warning = `Sobrante estimado: ${fromBaseDisplay(leftoverBaseQty, item.plannedUnit)}.`;
  }

  return {
    itemId: item.id,
    name: item.name,
    purchaseName: item.purchaseName || item.name,
    plannedTotalDisplay: fromBaseDisplay(plannedBaseQty, item.plannedUnit),
    purchaseRequiredDisplay: fromBaseDisplay(purchaseRequiredBaseQty, item.plannedUnit),
    buyDisplay: fromBaseDisplay(buyBaseQty, item.plannedUnit),
    plannedBaseQty: round(plannedBaseQty, 2),
    purchaseRequiredBaseQty: round(purchaseRequiredBaseQty, 2),
    buyBaseQty: round(buyBaseQty, 2),
    leftoverBaseQty: round(leftoverBaseQty, 2),
    unit: item.plannedUnit,
    packagesNeeded,
    estimatedCostClp: Math.round(estimatedCostClp),
    warning
  };
}

export function summarizeMealPlanPurchases(plan: MealPlan): MealPlanPurchaseSummary {
  const lines = plan.items.map(calculatePlanLine);
  const totalEstimatedClp = lines.reduce((acc, line) => acc + line.estimatedCostClp, 0);
  const itemsWithoutPrice = lines.filter((line) => line.estimatedCostClp <= 0).length;
  const warnings = lines.map((line) => line.warning).filter(Boolean) as string[];

  return {
    lines,
    totalEstimatedClp,
    costPerDayClp: plan.durationDays > 0 ? Math.round(totalEstimatedClp / plan.durationDays) : 0,
    itemsWithoutPrice,
    warnings
  };
}

export function createDefaultMealPlan(): MealPlan {
  const now = new Date().toISOString();

  return {
    id: "active-plan",
    name: "Plan semanal",
    durationDays: 7,
    items: [],
    createdAt: now,
    updatedAt: now
  };
}

export function planSummaryText(plan: MealPlan): string {
  const summary = summarizeMealPlanPurchases(plan);

  return [
    `NutriTrack — ${plan.name}`,
    `Duración: ${plan.durationDays} días`,
    `Costo estimado: ${formatClp(summary.totalEstimatedClp)}`,
    `Costo estimado por día: ${formatClp(summary.costPerDayClp)}`,
    "",
    "Lista estimada:",
    ...summary.lines.map((line) => {
      return `- ${line.purchaseName}: comprar ${line.buyDisplay} | plan consume ${line.plannedTotalDisplay} | estimado ${formatClp(line.estimatedCostClp)}`;
    })
  ].join("\n");
}
