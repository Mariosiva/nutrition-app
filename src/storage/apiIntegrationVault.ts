export interface ApiIntegrationConnections {
  usdaApiKey: string;
  spoonacularApiKey: string;
  edamamAppId: string;
  edamamAppKey: string;
  nutritionixAppId: string;
  nutritionixAppKey: string;
  calorieNinjasApiKey: string;
  serpApiKey: string;
  rapidApiKey: string;
  googleClientId: string;
  updatedAt?: string;
}

export type IntegrationStatus = "configured" | "missing" | "no_key_required" | "not_implemented";

const STORAGE_KEY = "nutritrack_api_connections_v2";

export const EMPTY_API_CONNECTIONS: ApiIntegrationConnections = {
  usdaApiKey: "",
  spoonacularApiKey: "",
  edamamAppId: "",
  edamamAppKey: "",
  nutritionixAppId: "",
  nutritionixAppKey: "",
  calorieNinjasApiKey: "",
  serpApiKey: "",
  rapidApiKey: "",
  googleClientId: ""
};

function cleanString(value: unknown): string {
  return String(value ?? "").trim();
}

export function getApiConnections(): ApiIntegrationConnections {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_API_CONNECTIONS };

    const parsed = JSON.parse(raw) as Partial<ApiIntegrationConnections>;

    return {
      usdaApiKey: cleanString(parsed.usdaApiKey),
      spoonacularApiKey: cleanString(parsed.spoonacularApiKey),
      edamamAppId: cleanString(parsed.edamamAppId),
      edamamAppKey: cleanString(parsed.edamamAppKey),
      nutritionixAppId: cleanString(parsed.nutritionixAppId),
      nutritionixAppKey: cleanString(parsed.nutritionixAppKey),
      calorieNinjasApiKey: cleanString(parsed.calorieNinjasApiKey),
      serpApiKey: cleanString(parsed.serpApiKey),
      rapidApiKey: cleanString(parsed.rapidApiKey),
      googleClientId: cleanString(parsed.googleClientId),
      updatedAt: parsed.updatedAt ? cleanString(parsed.updatedAt) : undefined
    };
  } catch {
    return { ...EMPTY_API_CONNECTIONS };
  }
}

export function saveApiConnections(connections: ApiIntegrationConnections): void {
  const clean: ApiIntegrationConnections = {
    usdaApiKey: cleanString(connections.usdaApiKey),
    spoonacularApiKey: cleanString(connections.spoonacularApiKey),
    edamamAppId: cleanString(connections.edamamAppId),
    edamamAppKey: cleanString(connections.edamamAppKey),
    nutritionixAppId: cleanString(connections.nutritionixAppId),
    nutritionixAppKey: cleanString(connections.nutritionixAppKey),
    calorieNinjasApiKey: cleanString(connections.calorieNinjasApiKey),
    serpApiKey: cleanString(connections.serpApiKey),
    rapidApiKey: cleanString(connections.rapidApiKey),
    googleClientId: cleanString(connections.googleClientId),
    updatedAt: new Date().toISOString()
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
}

export function clearApiConnections(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}

export function hasUsdaKey(): boolean {
  return getApiConnections().usdaApiKey.length > 0;
}

export function hasSpoonacularKey(): boolean {
  return getApiConnections().spoonacularApiKey.length > 0;
}

export function hasEdamamKeys(): boolean {
  const c = getApiConnections();
  return c.edamamAppId.length > 0 && c.edamamAppKey.length > 0;
}

export function hasNutritionixKeys(): boolean {
  const c = getApiConnections();
  return c.nutritionixAppId.length > 0 && c.nutritionixAppKey.length > 0;
}

export function hasCalorieNinjasKey(): boolean {
  return getApiConnections().calorieNinjasApiKey.length > 0;
}

export function hasSerpApiKey(): boolean {
  return getApiConnections().serpApiKey.length > 0;
}

export function hasRapidApiKey(): boolean {
  return getApiConnections().rapidApiKey.length > 0;
}

export function hasGoogleClientId(): boolean {
  return getApiConnections().googleClientId.length > 0;
}
