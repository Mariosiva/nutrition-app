export interface OnlinePriceCandidate {
  id: string;
  title: string;
  priceClp: number;
  currencyId: string;
  source: "mercadolibre_chile" | "manual" | "other";
  url?: string;
  imageUrl?: string;
  packageGrams?: number;
  pricePerKgClp?: number;
  priceBasis?: "kg" | "unit" | "package";
  observedAt: string;
}

export interface ShoppingPlanItem {
  id: string;
  query: string;
  name: string;
  neededQty: number;
  neededUnit: "g" | "kg" | "unit";
  selectedCandidate?: OnlinePriceCandidate;
  packageGrams?: number;
  estimatedCostClp?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShoppingListSummary {
  items: ShoppingPlanItem[];
  totalEstimatedClp: number;
  itemsWithPrice: number;
  itemsWithoutPrice: number;
}

export function roundMoney(value: number): number {
  return Math.round(value);
}

export function normalizeShoppingQuery(query: string): string {
  return query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ\s_-]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function inferPackageGramsFromTitle(title: string): number | undefined {
  const clean = title.toLowerCase().replace(",", ".").replace(/\s+/g, " ").trim();

  const kgMatch = clean.match(/([0-9]+(?:\.[0-9]+)?)\s*(kg|kilo|kilos)\b/);
  if (kgMatch) return Math.round(Number(kgMatch[1]) * 1000);

  const gMatch = clean.match(/([0-9]+(?:\.[0-9]+)?)\s*(g|gr|gramo|gramos)\b/);
  if (gMatch) return Math.round(Number(gMatch[1]));

  return undefined;
}

export function calculatePricePerKg(priceClp: number, packageGrams?: number): number | undefined {
  if (!Number.isFinite(priceClp) || priceClp <= 0) return undefined;
  if (!packageGrams || !Number.isFinite(packageGrams) || packageGrams <= 0) return undefined;
  return roundMoney((priceClp / packageGrams) * 1000);
}

export function normalizeNeededQty(qty: number, unit: "g" | "kg" | "unit"): number {
  if (!Number.isFinite(qty) || qty <= 0) return 0;
  if (unit === "kg") return qty * 1000;
  return qty;
}

export function estimateItemCostClp(item: ShoppingPlanItem): number {
  if (item.estimatedCostClp && item.estimatedCostClp > 0) return roundMoney(item.estimatedCostClp);

  const candidate = item.selectedCandidate;
  if (!candidate) return 0;

  const neededBaseQty = normalizeNeededQty(item.neededQty, item.neededUnit);

  if (candidate.priceBasis === "kg") {
    if (item.neededUnit === "unit") return roundMoney(candidate.priceClp * item.neededQty);
    return roundMoney(candidate.priceClp * (neededBaseQty / 1000));
  }

  if (candidate.priceBasis === "unit") return roundMoney(candidate.priceClp * item.neededQty);

  if (item.neededUnit === "unit") return roundMoney(candidate.priceClp * item.neededQty);

  const packageG = item.packageGrams ?? candidate.packageGrams;
  if (!packageG || packageG <= 0) return roundMoney(candidate.priceClp);

  return roundMoney(Math.ceil(neededBaseQty / packageG) * candidate.priceClp);
}

export function summarizeShoppingList(items: ShoppingPlanItem[]): ShoppingListSummary {
  const totalEstimatedClp = items.reduce((acc, item) => acc + estimateItemCostClp(item), 0);
  const itemsWithPrice = items.filter((item) => item.selectedCandidate || item.estimatedCostClp).length;

  return {
    items,
    totalEstimatedClp,
    itemsWithPrice,
    itemsWithoutPrice: items.length - itemsWithPrice
  };
}

export function formatClp(value: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0
  }).format(value);
}
