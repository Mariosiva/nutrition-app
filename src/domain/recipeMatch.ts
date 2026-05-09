export interface RecipeMatchScore {
  availableIngredients: string[];
  requiredIngredients: string[];
  usedIngredients: string[];
  missingIngredients: string[];
  unusedPantryIngredients: string[];
  recipeCoveragePct: number;
  pantryUsagePct: number;
  passesThreshold: boolean;
}

export function normalizeIngredientName(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ\s_-]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseIngredientInput(input: string): string[] {
  return Array.from(
    new Set(
      input
        .split(/[\n,;]+/g)
        .map((item) => normalizeIngredientName(item))
        .filter(Boolean)
    )
  );
}

function ingredientMatches(available: string, required: string): boolean {
  const a = normalizeIngredientName(available);
  const r = normalizeIngredientName(required);

  if (!a || !r) return false;
  if (a === r) return true;
  if (a.includes(r)) return true;
  if (r.includes(a)) return true;

  const aTokens = new Set(a.split(" ").filter((x) => x.length > 2));
  const rTokens = r.split(" ").filter((x) => x.length > 2);

  if (rTokens.length === 0) return false;

  const hits = rTokens.filter((token) => aTokens.has(token)).length;
  return hits / rTokens.length >= 0.66;
}

export function scoreRecipeByIngredients(
  availableIngredientsInput: string[],
  requiredIngredientsInput: string[],
  thresholdPct = 90
): RecipeMatchScore {
  const availableIngredients = Array.from(
    new Set(availableIngredientsInput.map(normalizeIngredientName).filter(Boolean))
  );

  const requiredIngredients = Array.from(
    new Set(requiredIngredientsInput.map(normalizeIngredientName).filter(Boolean))
  );

  const usedIngredients: string[] = [];
  const missingIngredients: string[] = [];

  for (const required of requiredIngredients) {
    const found = availableIngredients.some((available) => ingredientMatches(available, required));

    if (found) usedIngredients.push(required);
    else missingIngredients.push(required);
  }

  const unusedPantryIngredients = availableIngredients.filter((available) => {
    return !requiredIngredients.some((required) => ingredientMatches(available, required));
  });

  const recipeCoveragePct =
    requiredIngredients.length > 0
      ? Math.round((usedIngredients.length / requiredIngredients.length) * 100)
      : 0;

  const pantryUsagePct =
    availableIngredients.length > 0
      ? Math.round(((availableIngredients.length - unusedPantryIngredients.length) / availableIngredients.length) * 100)
      : 0;

  return {
    availableIngredients,
    requiredIngredients,
    usedIngredients,
    missingIngredients,
    unusedPantryIngredients,
    recipeCoveragePct,
    pantryUsagePct,
    passesThreshold: recipeCoveragePct >= thresholdPct
  };
}
