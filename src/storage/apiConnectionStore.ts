export type ApiConnectionId =
  | "usda"
  | "open_food_facts"
  | "open_prices"
  | "themealdb"
  | "mercadolibre_chile"
  | "nutritionix"
  | "calorieninjas"
  | "spoonacular"
  | "edamam"
  | "tasty"
  | "serpapi"
  | "google_drive";

export interface ApiConnectionSettings {
  usdaApiKey: string;
  nutritionixAppId: string;
  nutritionixApiKey: string;
  calorieNinjasApiKey: string;
  spoonacularApiKey: string;
  edamamAppId: string;
  edamamAppKey: string;
  tastyRapidApiKey: string;
  serpApiKey: string;
  googleClientId: string;
  updatedAt?: string;
}

export interface ApiConnectionDefinition {
  id: ApiConnectionId;
  name: string;
  group: "comida" | "recetas" | "precios" | "sync";
  description: string;
  noKey: boolean;
}

const STORAGE_KEY = "nutritrack_api_connections_v2";

export const API_CONNECTION_DEFINITIONS: ApiConnectionDefinition[] = [
  {
    id: "usda",
    name: "USDA FoodData Central",
    group: "comida",
    description: "Nutrientes y búsqueda libre de alimentos.",
    noKey: false
  },
  {
    id: "open_food_facts",
    name: "Open Food Facts",
    group: "comida",
    description: "Productos envasados, códigos de barra e imágenes cuando existen.",
    noKey: true
  },
  {
    id: "nutritionix",
    name: "Nutritionix",
    group: "comida",
    description: "Búsqueda nutricional por texto libre. Requiere App ID y API Key.",
    noKey: false
  },
  {
    id: "calorieninjas",
    name: "CalorieNinjas",
    group: "comida",
    description: "Consulta nutricional simple por texto. Requiere API Key.",
    noKey: false
  },
  {
    id: "themealdb",
    name: "TheMealDB",
    group: "recetas",
    description: "Recetas gratuitas con imágenes. No requiere clave.",
    noKey: true
  },
  {
    id: "spoonacular",
    name: "Spoonacular",
    group: "recetas",
    description: "Recetas por ingredientes, imágenes y nutrición. Requiere API Key.",
    noKey: false
  },
  {
    id: "edamam",
    name: "Edamam Recipes",
    group: "recetas",
    description: "Recetas de dieta con imágenes. Requiere APP ID y APP KEY.",
    noKey: false
  },
  {
    id: "tasty",
    name: "Tasty/RapidAPI",
    group: "recetas",
    description: "Recetas con imágenes vía RapidAPI. Preparado para conectar.",
    noKey: false
  },
  {
    id: "mercadolibre_chile",
    name: "MercadoLibre Chile",
    group: "precios",
    description: "Precios online referenciales en CLP. No requiere clave.",
    noKey: true
  },
  {
    id: "open_prices",
    name: "Open Prices",
    group: "precios",
    description: "Precios abiertos colaborativos. No requiere clave para consulta pública.",
    noKey: true
  },
  {
    id: "serpapi",
    name: "SerpApi / Google Shopping",
    group: "precios",
    description: "Búsqueda de precios en Google Shopping. Requiere API Key.",
    noKey: false
  },
  {
    id: "google_drive",
    name: "Google Drive Sync",
    group: "sync",
    description: "Backup y restauración en Drive appDataFolder. Requiere OAuth Client ID.",
    noKey: false
  }
];

const EMPTY_SETTINGS: ApiConnectionSettings = {
  usdaApiKey: "",
  nutritionixAppId: "",
  nutritionixApiKey: "",
  calorieNinjasApiKey: "",
  spoonacularApiKey: "",
  edamamAppId: "",
  edamamAppKey: "",
  tastyRapidApiKey: "",
  serpApiKey: "",
  googleClientId: ""
};

export function getApiConnections(): ApiConnectionSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_SETTINGS };

    const parsed = JSON.parse(raw) as Partial<ApiConnectionSettings>;

    return {
      ...EMPTY_SETTINGS,
      ...parsed
    };
  } catch {
    return { ...EMPTY_SETTINGS };
  }
}

export function saveApiConnections(settings: ApiConnectionSettings): void {
  const clean: ApiConnectionSettings = {
    usdaApiKey: settings.usdaApiKey.trim(),
    nutritionixAppId: settings.nutritionixAppId.trim(),
    nutritionixApiKey: settings.nutritionixApiKey.trim(),
    calorieNinjasApiKey: settings.calorieNinjasApiKey.trim(),
    spoonacularApiKey: settings.spoonacularApiKey.trim(),
    edamamAppId: settings.edamamAppId.trim(),
    edamamAppKey: settings.edamamAppKey.trim(),
    tastyRapidApiKey: settings.tastyRapidApiKey.trim(),
    serpApiKey: settings.serpApiKey.trim(),
    googleClientId: settings.googleClientId.trim(),
    updatedAt: new Date().toISOString()
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
}

export function clearApiConnections(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}

export function isApiConfigured(id: ApiConnectionId): boolean {
  const settings = getApiConnections();
  const def = API_CONNECTION_DEFINITIONS.find((item) => item.id === id);

  if (def?.noKey) return true;

  switch (id) {
    case "usda":
      return settings.usdaApiKey.length > 0;

    case "nutritionix":
      return settings.nutritionixAppId.length > 0 && settings.nutritionixApiKey.length > 0;

    case "calorieninjas":
      return settings.calorieNinjasApiKey.length > 0;

    case "spoonacular":
      return settings.spoonacularApiKey.length > 0;

    case "edamam":
      return settings.edamamAppId.length > 0 && settings.edamamAppKey.length > 0;

    case "tasty":
      return settings.tastyRapidApiKey.length > 0;

    case "serpapi":
      return settings.serpApiKey.length > 0;

    case "google_drive":
      return settings.googleClientId.length > 0;

    default:
      return false;
  }
}

export function apiStatusText(id: ApiConnectionId): string {
  const def = API_CONNECTION_DEFINITIONS.find((item) => item.id === id);

  if (def?.noKey) return "Disponible sin clave";

  return isApiConfigured(id) ? "Configurado" : "Pendiente";
}
