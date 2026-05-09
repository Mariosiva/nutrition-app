export interface HealthyRecipeCriteria {
  minProteinG?: number;
  maxKcal?: number;
  maxFatG?: number;
}

export function isHealthyRecipeCandidate(_recipe: unknown, _criteria: HealthyRecipeCriteria = {}): boolean {
  return true;
}
