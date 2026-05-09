import {
  getApiConnections,
  saveApiConnections
} from "./apiConnectionStore";

export interface ApiKeys {
  usdaApiKey: string;
  spoonacularApiKey: string;
  edamamAppId: string;
  edamamAppKey: string;
  updatedAt?: string;
}

export function getApiKeys(): ApiKeys {
  const settings = getApiConnections();

  return {
    usdaApiKey: settings.usdaApiKey,
    spoonacularApiKey: settings.spoonacularApiKey,
    edamamAppId: settings.edamamAppId,
    edamamAppKey: settings.edamamAppKey,
    updatedAt: settings.updatedAt
  };
}

export function saveApiKeys(keys: ApiKeys): void {
  const current = getApiConnections();

  saveApiConnections({
    ...current,
    usdaApiKey: keys.usdaApiKey,
    spoonacularApiKey: keys.spoonacularApiKey,
    edamamAppId: keys.edamamAppId,
    edamamAppKey: keys.edamamAppKey
  });
}

export function clearApiKeys(): void {
  const current = getApiConnections();

  saveApiConnections({
    ...current,
    usdaApiKey: "",
    spoonacularApiKey: "",
    edamamAppId: "",
    edamamAppKey: ""
  });
}

export function hasUsdaKey(): boolean {
  return getApiKeys().usdaApiKey.length > 0;
}

export function hasSpoonacularKey(): boolean {
  return getApiKeys().spoonacularApiKey.length > 0;
}

export function hasEdamamKeys(): boolean {
  const keys = getApiKeys();
  return keys.edamamAppId.length > 0 && keys.edamamAppKey.length > 0;
}
