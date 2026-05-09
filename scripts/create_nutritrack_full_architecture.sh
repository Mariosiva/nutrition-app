#!/usr/bin/env bash
set -euo pipefail
set +H

echo "============================================================"
echo "NUTRITRACK SERGIO — GENERADOR COMPLETO DE ARQUITECTURA"
echo "============================================================"

mkdir -p legacy
mkdir -p public
mkdir -p src/app
mkdir -p src/domain
mkdir -p src/contracts
mkdir -p src/storage
mkdir -p src/integrations/usda
mkdir -p src/integrations/openFoodFacts
mkdir -p src/integrations/recipes
mkdir -p src/ui/components
mkdir -p src/ui/views
mkdir -p src/styles
mkdir -p src/pwa
mkdir -p src/assets/icons
mkdir -p src/assets/illustrations
mkdir -p src/assets/brand
mkdir -p tests

touch src/assets/icons/.gitkeep
touch src/assets/illustrations/.gitkeep
touch src/assets/brand/.gitkeep

if [ -f app.js ]; then cp app.js legacy/app.legacy.js; fi
if [ -f config.js ]; then cp config.js legacy/config.legacy.js; fi
if [ -f usda.html ]; then cp usda.html legacy/usda.legacy.html; fi
if [ -f service-worker.js ]; then cp service-worker.js legacy/service-worker.legacy.js; fi
if [ -f index.html ]; then cp index.html legacy/index.legacy.html; fi

cat > package.json <<'JSON'
{
  "name": "nutrition-app",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "dexie": "^4.0.11",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "@types/node": "^22.10.2",
    "jsdom": "^25.0.1",
    "typescript": "^5.7.2",
    "vite": "^6.0.3",
    "vitest": "^2.1.8"
  }
}
JSON

cat > .gitignore <<'TXT'
node_modules/
dist/
.env
.env.local
.env.*.local
*.log
TXT

cat > .env.example <<'TXT'
VITE_USDA_API_KEY=
VITE_SPOONACULAR_API_KEY=
VITE_EDAMAM_APP_ID=
VITE_EDAMAM_APP_KEY=
TXT

cat > README_ARCHITECTURE.md <<'MD'
# NutriTrack Sergio

App local-first de nutrición, déficit controlado, búsqueda libre USDA, Open Food Facts, recetas sanas y seguimiento semanal.

## Principios

- Dominio separado de UI, storage y APIs externas.
- Datos externos pasan por mapper, contrato y validación.
- IndexedDB como storage local-first.
- PWA instalable.
- Diseño visual premium, móvil primero.
- Tests desde el inicio.

## Flujo USDA

Usuario escribe cualquier alimento -> normalizador/sinónimos -> USDA Search -> USDA Details -> mapper -> FoodContract -> validación -> IndexedDB.

## Flujo recetas

API externa -> mapper -> RecipeContract -> filtro saludable -> cálculo nutricional interno -> plantilla local.

## Estructura

- src/domain: motor nutricional y reglas.
- src/contracts: contratos Zod.
- src/storage: IndexedDB/Dexie.
- src/integrations: USDA, Open Food Facts y recetas.
- src/ui: componentes y vistas.
- src/styles: sistema visual premium.
- tests: pruebas automáticas.
MD

cat > tsconfig.json <<'JSON'
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vitest/globals"],
    "skipLibCheck": true,
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false
  },
  "include": ["src", "tests", "vite.config.ts"]
}
JSON

cat > vite.config.ts <<'TS'
import { defineConfig } from "vitest/config";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5173
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["tests/**/*.test.ts"]
  }
});
TS

cat > index.html <<'HTML'
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#07100d" />
    <meta name="description" content="NutriTrack Sergio: nutrición, déficit controlado, USDA y recetas sanas." />
    <link rel="manifest" href="/manifest.webmanifest" />
    <title>NutriTrack Sergio</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
HTML

cat > public/manifest.webmanifest <<'JSON'
{
  "name": "NutriTrack Sergio",
  "short_name": "NutriTrack",
  "description": "App local-first de nutrición, déficit controlado, USDA y recetas sanas.",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#07100d",
  "theme_color": "#07100d",
  "orientation": "portrait-primary",
  "icons": []
}
JSON

cat > public/service-worker.js <<'JS'
const CACHE_NAME = "nutritrack-shell-v1";
const APP_SHELL = ["/", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
});
JS

cat > src/vite-env.d.ts <<'TS'
/// <reference types="vite/client" />
TS

cat > src/app/config.ts <<'TS'
export const APP_CONFIG = {
  appName: "NutriTrack Sergio",
  defaultDailyKcal: 2150,
  defaultProteinGoalG: 180,
  defaultCarbsGoalG: 210,
  defaultFatGoalG: 62,
  kcalLowerTolerance: 100,
  kcalUpperTolerance: 100,
  usdaApiKey: import.meta.env.VITE_USDA_API_KEY ?? "",
  spoonacularApiKey: import.meta.env.VITE_SPOONACULAR_API_KEY ?? "",
  edamamAppId: import.meta.env.VITE_EDAMAM_APP_ID ?? "",
  edamamAppKey: import.meta.env.VITE_EDAMAM_APP_KEY ?? ""
} as const;
TS

cat > src/app/appState.ts <<'TS'
export type AppRoute =
  | "today"
  | "search"
  | "log"
  | "recipes"
  | "progress"
  | "settings";

export interface AppState {
  route: AppRoute;
  selectedDate: string;
}

export const appState: AppState = {
  route: "today",
  selectedDate: new Date().toLocaleDateString("en-CA")
};
TS

cat > src/app/commands.ts <<'TS'
import type { Food } from "../contracts/foodContract";
import type { FoodLogEntry } from "../contracts/logContract";

export type AppCommand =
  | { type: "food/add"; food: Food }
  | { type: "log/add"; entry: FoodLogEntry }
  | { type: "route/go"; route: string };
TS

cat > src/app/useCases.ts <<'TS'
import { scaleNutrients } from "../domain/nutrition";
import type { Food } from "../contracts/foodContract";

export function previewFoodLog(food: Food, grams: number) {
  return {
    foodId: food.id,
    foodName: food.name,
    grams,
    nutrients: scaleNutrients(food.nutrientsPer100g, grams)
  };
}
TS

cat > src/contracts/foodContract.ts <<'TS'
import { z } from "zod";

export const FoodSourceSchema = z.enum([
  "local",
  "manual",
  "usda",
  "open_food_facts",
  "recipe",
  "imported"
]);

export const FoodCategorySchema = z.enum([
  "protein",
  "carb",
  "fat",
  "vegetable",
  "fruit",
  "dairy",
  "legume",
  "processed",
  "drink",
  "mixed",
  "unknown"
]);

export const NutritionPer100gSchema = z.object({
  kcal: z.number().finite().min(0).max(1000),
  proteinG: z.number().finite().min(0).max(100),
  carbsG: z.number().finite().min(0).max(100),
  fatG: z.number().finite().min(0).max(100),
  fiberG: z.number().finite().min(0).max(100).default(0),
  sodiumMg: z.number().finite().min(0).max(100000).default(0)
});

export const FoodSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(180),
  brand: z.string().max(120).optional(),
  source: FoodSourceSchema,
  sourceRef: z.string().optional(),
  category: FoodCategorySchema.default("unknown"),
  servingBasis: z.literal("per_100g").default("per_100g"),
  rawOrCooked: z.enum(["raw", "cooked", "unknown"]).default("unknown"),
  nutrientsPer100g: NutritionPer100gSchema,
  confidence: z.number().finite().min(0).max(1).default(0.8),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export type Food = z.infer<typeof FoodSchema>;
export type NutritionPer100g = z.infer<typeof NutritionPer100gSchema>;

export function parseFood(input: unknown): Food {
  return FoodSchema.parse(input);
}
TS

cat > src/contracts/logContract.ts <<'TS'
import { z } from "zod";
import { NutritionPer100gSchema } from "./foodContract";

export const MealTypeSchema = z.enum([
  "breakfast",
  "lunch",
  "dinner",
  "snack",
  "other"
]);

export const FoodLogEntrySchema = z.object({
  id: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  meal: MealTypeSchema,
  foodId: z.string().min(1),
  foodNameSnapshot: z.string().min(1),
  grams: z.number().finite().positive().max(5000),
  nutrientsSnapshot: NutritionPer100gSchema,
  note: z.string().max(500).optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export type MealType = z.infer<typeof MealTypeSchema>;
export type FoodLogEntry = z.infer<typeof FoodLogEntrySchema>;
TS

cat > src/contracts/recipeContract.ts <<'TS'
import { z } from "zod";
import { NutritionPer100gSchema } from "./foodContract";

export const RecipeIngredientSchema = z.object({
  foodId: z.string().min(1),
  foodNameSnapshot: z.string().min(1),
  grams: z.number().finite().positive().max(10000)
});

export const RecipeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(180),
  source: z.enum(["local", "manual", "themealdb", "spoonacular", "edamam", "imported"]),
  sourceRef: z.string().optional(),
  tags: z.array(z.string()).default([]),
  servings: z.number().finite().positive().max(50).default(1),
  ingredients: z.array(RecipeIngredientSchema).default([]),
  nutrientsTotal: NutritionPer100gSchema.optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export type Recipe = z.infer<typeof RecipeSchema>;
export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;
TS

cat > src/contracts/userSettingsContract.ts <<'TS'
import { z } from "zod";

export const UserSettingsSchema = z.object({
  id: z.literal("default").default("default"),
  dailyKcalGoal: z.number().finite().min(1200).max(6000).default(2150),
  proteinGoalG: z.number().finite().min(50).max(350).default(180),
  carbsGoalG: z.number().finite().min(0).max(800).default(210),
  fatGoalG: z.number().finite().min(20).max(250).default(62),
  kcalLowerTolerance: z.number().finite().min(0).max(1000).default(100),
  kcalUpperTolerance: z.number().finite().min(0).max(1000).default(100),
  theme: z.enum(["dark", "light", "system"]).default("dark"),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export type UserSettings = z.infer<typeof UserSettingsSchema>;
TS

cat > src/domain/nutrition.ts <<'TS'
import type { NutritionPer100g } from "../contracts/foodContract";

export interface NutritionTotals {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sodiumMg: number;
}

export function roundNutrient(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function scaleNutrients(per100g: NutritionPer100g, grams: number): NutritionTotals {
  if (!Number.isFinite(grams) || grams < 0) {
    throw new Error("grams debe ser un número >= 0");
  }

  const factor = grams / 100;

  return {
    kcal: roundNutrient(per100g.kcal * factor),
    proteinG: roundNutrient(per100g.proteinG * factor),
    carbsG: roundNutrient(per100g.carbsG * factor),
    fatG: roundNutrient(per100g.fatG * factor),
    fiberG: roundNutrient((per100g.fiberG ?? 0) * factor),
    sodiumMg: roundNutrient((per100g.sodiumMg ?? 0) * factor)
  };
}

export function sumNutrients(items: NutritionTotals[]): NutritionTotals {
  return items.reduce<NutritionTotals>(
    (acc, item) => ({
      kcal: roundNutrient(acc.kcal + item.kcal),
      proteinG: roundNutrient(acc.proteinG + item.proteinG),
      carbsG: roundNutrient(acc.carbsG + item.carbsG),
      fatG: roundNutrient(acc.fatG + item.fatG),
      fiberG: roundNutrient(acc.fiberG + item.fiberG),
      sodiumMg: roundNutrient(acc.sodiumMg + item.sodiumMg)
    }),
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, sodiumMg: 0 }
  );
}

export function macroKcal(proteinG: number, carbsG: number, fatG: number): number {
  return roundNutrient(proteinG * 4 + carbsG * 4 + fatG * 9);
}

export function macroEnergyDifference(total: NutritionTotals): number {
  return roundNutrient(total.kcal - macroKcal(total.proteinG, total.carbsG, total.fatG));
}
TS

cat > src/domain/goals.ts <<'TS'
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
TS

cat > src/domain/adherence.ts <<'TS'
import type { NutritionTotals } from "./nutrition";
import type { DailyGoals } from "./goals";

export type DayStatus =
  | "in_range"
  | "missing_protein"
  | "too_low"
  | "exceeded"
  | "incomplete";

export interface DayEvaluation {
  status: DayStatus;
  kcalDelta: number;
  proteinDelta: number;
  isValidDay: boolean;
  message: string;
}

export function evaluateDay(total: NutritionTotals, goals: DailyGoals): DayEvaluation {
  const lower = goals.kcal - goals.kcalLowerTolerance;
  const upper = goals.kcal + goals.kcalUpperTolerance;

  const kcalDelta = Math.round(total.kcal - goals.kcal);
  const proteinDelta = Math.round(total.proteinG - goals.proteinG);

  if (total.kcal <= 0) {
    return {
      status: "incomplete",
      kcalDelta,
      proteinDelta,
      isValidDay: false,
      message: "Día incompleto: faltan registros."
    };
  }

  if (total.kcal < lower) {
    return {
      status: "too_low",
      kcalDelta,
      proteinDelta,
      isValidDay: false,
      message: "Calorías demasiado bajas: riesgo de hambre o abandono."
    };
  }

  if (total.kcal > upper) {
    return {
      status: "exceeded",
      kcalDelta,
      proteinDelta,
      isValidDay: false,
      message: "Día excedido: revisar promedio semanal."
    };
  }

  if (total.proteinG < goals.proteinG) {
    return {
      status: "missing_protein",
      kcalDelta,
      proteinDelta,
      isValidDay: false,
      message: "Calorías en rango, pero falta proteína."
    };
  }

  return {
    status: "in_range",
    kcalDelta,
    proteinDelta,
    isValidDay: true,
    message: "Día válido: calorías y proteína en rango."
  };
}
TS

cat > src/domain/progress.ts <<'TS'
export function movingAverage(values: number[], windowSize: number): Array<number | null> {
  return values.map((_, index) => {
    if (index + 1 < windowSize) return null;
    const slice = values.slice(index + 1 - windowSize, index + 1);
    return Math.round((slice.reduce((a, b) => a + b, 0) / slice.length) * 10) / 10;
  });
}
TS

cat > src/domain/recipes.ts <<'TS'
import type { NutritionTotals } from "./nutrition";
import { sumNutrients } from "./nutrition";

export function calculateRecipeTotals(items: NutritionTotals[]): NutritionTotals {
  return sumNutrients(items);
}
TS

cat > src/storage/db.ts <<'TS'
import Dexie, { type Table } from "dexie";
import type { Food } from "../contracts/foodContract";
import type { FoodLogEntry } from "../contracts/logContract";
import type { Recipe } from "../contracts/recipeContract";
import type { UserSettings } from "../contracts/userSettingsContract";

export class NutritionDatabase extends Dexie {
  foods!: Table<Food, string>;
  logs!: Table<FoodLogEntry, string>;
  recipes!: Table<Recipe, string>;
  settings!: Table<UserSettings, string>;

  constructor() {
    super("nutrition_app_db");

    this.version(1).stores({
      foods: "id, name, source, category, updatedAt",
      logs: "id, date, meal, foodId, updatedAt",
      recipes: "id, name, source, updatedAt",
      settings: "id"
    });
  }
}

export const db = new NutritionDatabase();
TS

cat > src/storage/foodRepository.ts <<'TS'
import { db } from "./db";
import { parseFood, type Food } from "../contracts/foodContract";

export const foodRepository = {
  async save(food: Food): Promise<string> {
    const parsed = parseFood(food);
    await db.foods.put(parsed);
    return parsed.id;
  },

  async all(): Promise<Food[]> {
    return db.foods.orderBy("name").toArray();
  },

  async get(id: string): Promise<Food | undefined> {
    return db.foods.get(id);
  },

  async searchLocal(query: string): Promise<Food[]> {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const foods = await db.foods.toArray();
    return foods.filter((food) => food.name.toLowerCase().includes(q));
  },

  async remove(id: string): Promise<void> {
    await db.foods.delete(id);
  }
};
TS

cat > src/storage/logRepository.ts <<'TS'
import { db } from "./db";
import type { FoodLogEntry } from "../contracts/logContract";
import { FoodLogEntrySchema } from "../contracts/logContract";

export const logRepository = {
  async save(entry: FoodLogEntry): Promise<string> {
    const parsed = FoodLogEntrySchema.parse(entry);
    await db.logs.put(parsed);
    return parsed.id;
  },

  async byDate(date: string): Promise<FoodLogEntry[]> {
    return db.logs.where("date").equals(date).toArray();
  },

  async remove(id: string): Promise<void> {
    await db.logs.delete(id);
  }
};
TS

cat > src/storage/recipeRepository.ts <<'TS'
import { db } from "./db";
import type { Recipe } from "../contracts/recipeContract";
import { RecipeSchema } from "../contracts/recipeContract";

export const recipeRepository = {
  async save(recipe: Recipe): Promise<string> {
    const parsed = RecipeSchema.parse(recipe);
    await db.recipes.put(parsed);
    return parsed.id;
  },

  async all(): Promise<Recipe[]> {
    return db.recipes.orderBy("name").toArray();
  }
};
TS

cat > src/storage/settingsRepository.ts <<'TS'
import { db } from "./db";
import type { UserSettings } from "../contracts/userSettingsContract";
import { UserSettingsSchema } from "../contracts/userSettingsContract";

export const settingsRepository = {
  async get(): Promise<UserSettings | undefined> {
    return db.settings.get("default");
  },

  async save(settings: UserSettings): Promise<void> {
    await db.settings.put(UserSettingsSchema.parse(settings));
  }
};
TS

cat > src/storage/backupService.ts <<'TS'
import { db } from "./db";

export async function exportBackup() {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    foods: await db.foods.toArray(),
    logs: await db.logs.toArray(),
    recipes: await db.recipes.toArray(),
    settings: await db.settings.toArray()
  };
}
TS

cat > src/storage/migrations.ts <<'TS'
export const CURRENT_SCHEMA_VERSION = 1;

export function assertSupportedSchemaVersion(version: number): void {
  if (version !== CURRENT_SCHEMA_VERSION) {
    throw new Error("Versión de backup no soportada: " + version);
  }
}
TS

cat > src/integrations/usda/usdaClient.ts <<'TS'
export interface UsdaSearchParams {
  query: string;
  apiKey: string;
  pageSize?: number;
}

export async function searchUsdaFoods(params: UsdaSearchParams): Promise<unknown> {
  const url = new URL("https://api.nal.usda.gov/fdc/v1/foods/search");
  url.searchParams.set("api_key", params.apiKey);
  url.searchParams.set("query", params.query);
  url.searchParams.set("pageSize", String(params.pageSize ?? 15));

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("USDA search error: " + response.status);
  }

  return response.json();
}

export async function getUsdaFoodDetails(fdcId: number | string, apiKey: string): Promise<unknown> {
  const url = new URL("https://api.nal.usda.gov/fdc/v1/food/" + String(fdcId));
  url.searchParams.set("api_key", apiKey);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("USDA details error: " + response.status);
  }

  return response.json();
}
TS

cat > src/integrations/usda/usdaSynonyms.ts <<'TS'
export const USDA_SPANISH_SYNONYMS: Record<string, string> = {
  "trutro de pollo": "chicken thigh",
  "pollo trutro": "chicken thigh",
  "pechuga de pollo": "chicken breast",
  "arroz cocido": "cooked rice",
  "arroz crudo": "raw rice",
  "papa cocida": "boiled potato",
  "papa": "potato",
  "avena": "oats",
  "huevo": "egg",
  "lentejas cocidas": "cooked lentils",
  "atun": "tuna",
  "atún": "tuna",
  "leche": "milk",
  "yogurt": "yogurt"
};

export function normalizeUsdaQuery(query: string): string {
  const clean = query.trim().toLowerCase();
  return USDA_SPANISH_SYNONYMS[clean] ?? clean;
}
TS

cat > src/integrations/usda/usdaMapper.ts <<'TS'
import { FoodSchema, type Food } from "../../contracts/foodContract";

function findNutrient(food: any, names: string[], nutrientNumbers: string[] = []): number {
  const nutrients = food?.foodNutrients ?? [];

  for (const item of nutrients) {
    const name = String(item?.nutrientName ?? item?.nutrient?.name ?? "").toLowerCase();
    const number = String(item?.nutrientNumber ?? item?.nutrient?.number ?? "");

    const matchesName = names.some((target) => name.includes(target.toLowerCase()));
    const matchesNumber = nutrientNumbers.includes(number);

    if (matchesName || matchesNumber) {
      const value = Number(item?.value ?? item?.amount ?? 0);
      return Number.isFinite(value) ? value : 0;
    }
  }

  return 0;
}

export function mapUsdaFoodToInternal(raw: any): Food {
  const now = new Date().toISOString();

  const candidate = {
    id: "usda-" + String(raw?.fdcId),
    name: String(raw?.description ?? "USDA food"),
    brand: raw?.brandOwner ? String(raw.brandOwner) : undefined,
    source: "usda",
    sourceRef: String(raw?.fdcId ?? ""),
    category: "unknown",
    servingBasis: "per_100g",
    rawOrCooked: "unknown",
    nutrientsPer100g: {
      kcal: findNutrient(raw, ["energy"], ["208"]),
      proteinG: findNutrient(raw, ["protein"], ["203"]),
      carbsG: findNutrient(raw, ["carbohydrate"], ["205"]),
      fatG: findNutrient(raw, ["total lipid", "total fat"], ["204"]),
      fiberG: findNutrient(raw, ["fiber"], ["291"]),
      sodiumMg: findNutrient(raw, ["sodium"], ["307"])
    },
    confidence: 0.85,
    createdAt: now,
    updatedAt: now
  };

  return FoodSchema.parse(candidate);
}
TS

cat > src/integrations/usda/usdaSearchService.ts <<'TS'
import { APP_CONFIG } from "../../app/config";
import { searchUsdaFoods } from "./usdaClient";
import { normalizeUsdaQuery } from "./usdaSynonyms";

export async function searchFoodInUsdaFreeText(query: string) {
  const normalized = normalizeUsdaQuery(query);

  if (!APP_CONFIG.usdaApiKey) {
    throw new Error("Falta VITE_USDA_API_KEY en .env.local");
  }

  return searchUsdaFoods({
    query: normalized,
    apiKey: APP_CONFIG.usdaApiKey,
    pageSize: 15
  });
}
TS

cat > src/integrations/openFoodFacts/openFoodFactsClient.ts <<'TS'
export async function searchOpenFoodFacts(query: string): Promise<unknown> {
  const url = new URL("https://world.openfoodfacts.org/cgi/search.pl");
  url.searchParams.set("search_terms", query);
  url.searchParams.set("search_simple", "1");
  url.searchParams.set("action", "process");
  url.searchParams.set("json", "1");

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("Open Food Facts error: " + response.status);
  }

  return response.json();
}
TS

cat > src/integrations/openFoodFacts/openFoodFactsMapper.ts <<'TS'
import { FoodSchema, type Food } from "../../contracts/foodContract";

export function mapOpenFoodFactsProductToInternal(product: any): Food {
  const now = new Date().toISOString();
  const n = product?.nutriments ?? {};

  return FoodSchema.parse({
    id: "off-" + String(product?.code ?? crypto.randomUUID()),
    name: String(product?.product_name ?? "Open Food Facts product"),
    brand: product?.brands ? String(product.brands) : undefined,
    source: "open_food_facts",
    sourceRef: String(product?.code ?? ""),
    category: "processed",
    servingBasis: "per_100g",
    rawOrCooked: "unknown",
    nutrientsPer100g: {
      kcal: Number(n["energy-kcal_100g"] ?? 0),
      proteinG: Number(n.proteins_100g ?? 0),
      carbsG: Number(n.carbohydrates_100g ?? 0),
      fatG: Number(n.fat_100g ?? 0),
      fiberG: Number(n.fiber_100g ?? 0),
      sodiumMg: Number(n.sodium_100g ?? 0) * 1000
    },
    confidence: 0.7,
    createdAt: now,
    updatedAt: now
  });
}
TS

cat > src/integrations/openFoodFacts/barcodeService.ts <<'TS'
export async function getOpenFoodFactsByBarcode(barcode: string): Promise<unknown> {
  const response = await fetch("https://world.openfoodfacts.org/api/v2/product/" + encodeURIComponent(barcode));

  if (!response.ok) {
    throw new Error("Open Food Facts barcode error: " + response.status);
  }

  return response.json();
}
TS

cat > src/integrations/recipes/theMealDbClient.ts <<'TS'
export async function searchTheMealDbRecipes(query: string): Promise<unknown> {
  const url = new URL("https://www.themealdb.com/api/json/v1/1/search.php");
  url.searchParams.set("s", query);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("TheMealDB error: " + response.status);
  }

  return response.json();
}
TS

cat > src/integrations/recipes/spoonacularClient.ts <<'TS'
import { APP_CONFIG } from "../../app/config";

export async function searchSpoonacularRecipes(query: string): Promise<unknown> {
  if (!APP_CONFIG.spoonacularApiKey) {
    throw new Error("Falta VITE_SPOONACULAR_API_KEY en .env.local");
  }

  const url = new URL("https://api.spoonacular.com/recipes/complexSearch");
  url.searchParams.set("apiKey", APP_CONFIG.spoonacularApiKey);
  url.searchParams.set("query", query);
  url.searchParams.set("number", "10");

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("Spoonacular error: " + response.status);
  }

  return response.json();
}
TS

cat > src/integrations/recipes/edamamClient.ts <<'TS'
import { APP_CONFIG } from "../../app/config";

export async function searchEdamamRecipes(query: string): Promise<unknown> {
  if (!APP_CONFIG.edamamAppId || !APP_CONFIG.edamamAppKey) {
    throw new Error("Faltan credenciales Edamam en .env.local");
  }

  const url = new URL("https://api.edamam.com/api/recipes/v2");
  url.searchParams.set("type", "public");
  url.searchParams.set("q", query);
  url.searchParams.set("app_id", APP_CONFIG.edamamAppId);
  url.searchParams.set("app_key", APP_CONFIG.edamamAppKey);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("Edamam error: " + response.status);
  }

  return response.json();
}
TS

cat > src/integrations/recipes/recipeMapper.ts <<'TS'
import { RecipeSchema, type Recipe } from "../../contracts/recipeContract";

export function createEmptyRecipeFromExternal(name: string, source: Recipe["source"], sourceRef?: string): Recipe {
  const now = new Date().toISOString();

  return RecipeSchema.parse({
    id: source + "-" + crypto.randomUUID(),
    name,
    source,
    sourceRef,
    tags: [],
    servings: 1,
    ingredients: [],
    createdAt: now,
    updatedAt: now
  });
}
TS

cat > src/integrations/recipes/healthyRecipeFilter.ts <<'TS'
export interface HealthyRecipeCriteria {
  minProteinG?: number;
  maxKcal?: number;
  maxFatG?: number;
}

export function isHealthyRecipeCandidate(_recipe: unknown, _criteria: HealthyRecipeCriteria = {}): boolean {
  return true;
}
TS

cat > src/pwa/serviceWorkerRegistration.ts <<'TS'
export function registerServiceWorker(): void {
  if (!("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js").catch((error) => {
      console.warn("No se pudo registrar service worker:", error);
    });
  });
}
TS

cat > src/ui/components/Button.ts <<'TS'
export function Button(label: string, variant: "primary" | "ghost" = "primary"): HTMLButtonElement {
  const button = document.createElement("button");
  button.className = "btn " + (variant === "primary" ? "btn-primary" : "btn-ghost");
  button.textContent = label;
  return button;
}
TS

cat > src/ui/components/Badge.ts <<'TS'
export function Badge(label: string, variant: "success" | "warning" | "danger" | "muted" = "muted"): HTMLElement {
  const span = document.createElement("span");
  span.className = "badge badge-" + variant;
  span.textContent = label;
  return span;
}
TS

cat > src/ui/components/StatCard.ts <<'TS'
export function StatCard(title: string, value: string, subtitle: string): HTMLElement {
  const card = document.createElement("article");
  card.className = "card stat-card";

  const titleEl = document.createElement("p");
  titleEl.className = "stat-card__title";
  titleEl.textContent = title;

  const valueEl = document.createElement("strong");
  valueEl.className = "stat-card__value";
  valueEl.textContent = value;

  const subtitleEl = document.createElement("span");
  subtitleEl.className = "stat-card__subtitle";
  subtitleEl.textContent = subtitle;

  card.append(titleEl, valueEl, subtitleEl);
  return card;
}
TS

cat > src/ui/components/ProgressBar.ts <<'TS'
export function ProgressBar(value: number, goal: number): HTMLElement {
  const pct = goal > 0 ? Math.min(100, Math.round((value / goal) * 100)) : 0;
  const el = document.createElement("div");
  el.className = "progress";

  const fill = document.createElement("div");
  fill.className = "progress__fill";
  fill.style.width = String(pct) + "%";

  el.appendChild(fill);
  return el;
}
TS

cat > src/ui/components/MacroRing.ts <<'TS'
export function MacroRing(label: string, value: number, goal: number): HTMLElement {
  const pct = goal > 0 ? Math.min(100, Math.round((value / goal) * 100)) : 0;
  const el = document.createElement("div");
  el.className = "macro-ring";
  el.style.setProperty("--pct", String(pct));

  const inner = document.createElement("div");
  inner.className = "macro-ring__inner";

  const strong = document.createElement("strong");
  strong.textContent = String(pct) + "%";

  const span = document.createElement("span");
  span.textContent = label;

  inner.append(strong, span);
  el.appendChild(inner);
  return el;
}
TS

cat > src/ui/components/FoodCard.ts <<'TS'
export function FoodCard(name: string, detail: string): HTMLElement {
  const card = document.createElement("article");
  card.className = "card food-card";

  const box = document.createElement("div");
  const strong = document.createElement("strong");
  strong.textContent = name;
  const p = document.createElement("p");
  p.textContent = detail;
  p.className = "muted";

  box.append(strong, p);

  const button = document.createElement("button");
  button.className = "btn btn-ghost";
  button.textContent = "Agregar";

  card.append(box, button);
  return card;
}
TS

cat > src/ui/components/MealSection.ts <<'TS'
export function MealSection(title: string): HTMLElement {
  const section = document.createElement("section");
  section.className = "meal-section card";

  const header = document.createElement("div");
  header.className = "section-title";

  const h2 = document.createElement("h2");
  h2.textContent = title;

  const button = document.createElement("button");
  button.className = "btn btn-ghost";
  button.textContent = "+";

  const p = document.createElement("p");
  p.className = "muted";
  p.textContent = "Sin alimentos todavía.";

  header.append(h2, button);
  section.append(header, p);

  return section;
}
TS

cat > src/ui/components/SearchBox.ts <<'TS'
export function SearchBox(placeholder = "Busca cualquier alimento en USDA"): HTMLInputElement {
  const input = document.createElement("input");
  input.className = "search-box";
  input.type = "search";
  input.placeholder = placeholder;
  return input;
}
TS

cat > src/ui/components/RecipeCard.ts <<'TS'
export function RecipeCard(name: string, meta: string): HTMLElement {
  const card = document.createElement("article");
  card.className = "card recipe-card";

  const badge = document.createElement("span");
  badge.className = "badge badge-success";
  badge.textContent = "Receta sana";

  const h3 = document.createElement("h3");
  h3.textContent = name;

  const p = document.createElement("p");
  p.className = "muted";
  p.textContent = meta;

  const button = document.createElement("button");
  button.className = "btn btn-primary";
  button.textContent = "Guardar plantilla";

  card.append(badge, h3, p, button);
  return card;
}
TS

cat > src/ui/components/EmptyState.ts <<'TS'
export function EmptyState(title: string, message: string): HTMLElement {
  const el = document.createElement("div");
  el.className = "empty-state card";

  const h2 = document.createElement("h2");
  h2.textContent = title;

  const p = document.createElement("p");
  p.className = "muted";
  p.textContent = message;

  el.append(h2, p);
  return el;
}
TS

cat > src/ui/components/Toast.ts <<'TS'
export function showToast(message: string): void {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 2500);
}
TS

cat > src/ui/components/Modal.ts <<'TS'
export function Modal(title: string, body: HTMLElement): HTMLElement {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";

  const modal = document.createElement("section");
  modal.className = "modal card";

  const heading = document.createElement("h2");
  heading.textContent = title;

  modal.append(heading, body);
  overlay.appendChild(modal);

  return overlay;
}
TS

cat > src/ui/components/TopBar.ts <<'TS'
export function renderTopBar(): HTMLElement {
  const el = document.createElement("header");
  el.className = "topbar";

  const box = document.createElement("div");

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Plan Sergio";

  const h1 = document.createElement("h1");
  h1.textContent = "NutriTrack";

  const badge = document.createElement("span");
  badge.className = "badge badge-success";
  badge.textContent = "Base creada";

  box.append(eyebrow, h1);
  el.append(box, badge);

  return el;
}
TS

cat > src/ui/components/BottomNav.ts <<'TS'
const items = [
  ["Hoy", "today"],
  ["Buscar", "search"],
  ["Registro", "log"],
  ["Recetas", "recipes"],
  ["Progreso", "progress"]
];

export function renderBottomNav(): HTMLElement {
  const nav = document.createElement("nav");
  nav.className = "bottom-nav";

  for (const [label, route] of items) {
    const button = document.createElement("button");
    button.className = "bottom-nav__item";
    button.dataset.route = route;
    button.textContent = label;
    nav.appendChild(button);
  }

  return nav;
}
TS

cat > src/ui/views/TodayView.ts <<'TS'
import { StatCard } from "../components/StatCard";
import { MacroRing } from "../components/MacroRing";
import { MealSection } from "../components/MealSection";
import { ProgressBar } from "../components/ProgressBar";

export function renderTodayView(): HTMLElement {
  const view = document.createElement("div");
  view.className = "view view-today";

  const hero = document.createElement("section");
  hero.className = "hero-card card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Déficit controlado";

  const h2 = document.createElement("h2");
  h2.textContent = "0 / 2150 kcal";

  const p = document.createElement("p");
  p.className = "muted";
  p.textContent = "Arquitectura creada. Siguiente paso: conectar motor, registro, USDA y recetas.";

  hero.append(eyebrow, h2, ProgressBar(0, 2150), p);

  const grid = document.createElement("section");
  grid.className = "stats-grid";
  grid.appendChild(StatCard("Proteína", "0 / 180 g", "mínimo diario"));
  grid.appendChild(StatCard("Carbos", "0 / 210 g", "objetivo flexible"));
  grid.appendChild(StatCard("Grasas", "0 / 62 g", "control diario"));
  grid.appendChild(MacroRing("kcal", 0, 2150));

  view.appendChild(hero);
  view.appendChild(grid);
  view.appendChild(MealSection("Desayuno"));
  view.appendChild(MealSection("Almuerzo"));
  view.appendChild(MealSection("Cena"));
  view.appendChild(MealSection("Snack"));

  return view;
}
TS

cat > src/ui/views/FoodSearchView.ts <<'TS'
import { SearchBox } from "../components/SearchBox";
import { EmptyState } from "../components/EmptyState";

export function renderFoodSearchView(): HTMLElement {
  const view = document.createElement("div");
  view.className = "view";
  view.appendChild(SearchBox());
  view.appendChild(EmptyState("Busca un alimento", "USDA funcionará como búsqueda libre, no como lista cerrada."));
  return view;
}
TS

cat > src/ui/views/LogView.ts <<'TS'
import { EmptyState } from "../components/EmptyState";

export function renderLogView(): HTMLElement {
  return EmptyState("Registro diario", "Aquí irán las comidas registradas por fecha.");
}
TS

cat > src/ui/views/RecipesView.ts <<'TS'
import { RecipeCard } from "../components/RecipeCard";

export function renderRecipesView(): HTMLElement {
  const view = document.createElement("div");
  view.className = "view";
  view.appendChild(RecipeCard("Bowl alto en proteína", "Plantilla local · cálculo interno pendiente"));
  return view;
}
TS

cat > src/ui/views/ProgressView.ts <<'TS'
import { EmptyState } from "../components/EmptyState";

export function renderProgressView(): HTMLElement {
  return EmptyState("Progreso", "Aquí irá peso promedio 7 días, adherencia semanal y tendencia.");
}
TS

cat > src/ui/views/SettingsView.ts <<'TS'
import { EmptyState } from "../components/EmptyState";

export function renderSettingsView(): HTMLElement {
  return EmptyState("Configuración", "Aquí irán metas, API keys locales y preferencias visuales.");
}
TS

cat > src/ui/components/AppShell.ts <<'TS'
import { renderTopBar } from "./TopBar";
import { renderBottomNav } from "./BottomNav";
import { renderTodayView } from "../views/TodayView";

export function renderAppShell(root: HTMLElement): void {
  root.innerHTML = "";

  const shell = document.createElement("main");
  shell.className = "app-shell";
  shell.appendChild(renderTopBar());

  const content = document.createElement("section");
  content.className = "app-content";
  content.appendChild(renderTodayView());

  shell.appendChild(content);
  shell.appendChild(renderBottomNav());

  root.appendChild(shell);
}
TS

cat > src/main.ts <<'TS'
import "./styles/tokens.css";
import "./styles/reset.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/components.css";
import "./styles/themes.css";
import "./styles/animations.css";
import "./styles/utilities.css";

import { renderAppShell } from "./ui/components/AppShell";
import { registerServiceWorker } from "./pwa/serviceWorkerRegistration";

const root = document.querySelector<HTMLDivElement>("#app");

if (!root) {
  throw new Error("No existe el nodo #app en index.html");
}

renderAppShell(root);
registerServiceWorker();
TS

cat > src/styles/tokens.css <<'CSS'
:root {
  --color-bg: #07100d;
  --color-bg-soft: #0b1712;
  --color-surface: #101b17;
  --color-surface-2: #15231e;
  --color-border: rgba(255, 255, 255, 0.08);

  --color-primary: #7cff9b;
  --color-primary-strong: #2fe66d;
  --color-secondary: #8ad7ff;

  --color-warning: #ffd166;
  --color-danger: #ff6b6b;
  --color-muted: #9aa7a0;

  --text-main: #f4fff8;
  --text-soft: #b8c7bf;

  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 24px;
  --radius-xl: 32px;

  --shadow-card: 0 18px 60px rgba(0, 0, 0, 0.28);
  --shadow-soft: 0 8px 30px rgba(0, 0, 0, 0.18);

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;

  --font-main: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
CSS

cat > src/styles/reset.css <<'CSS'
* {
  box-sizing: border-box;
}

html {
  min-height: 100%;
  background: var(--color-bg);
}

body {
  min-height: 100%;
  margin: 0;
}

button,
input {
  font: inherit;
}
CSS

cat > src/styles/base.css <<'CSS'
body {
  font-family: var(--font-main);
  color: var(--text-main);
  background:
    radial-gradient(circle at top left, rgba(124, 255, 155, 0.18), transparent 32rem),
    radial-gradient(circle at top right, rgba(138, 215, 255, 0.12), transparent 28rem),
    var(--color-bg);
}

h1,
h2,
h3,
p {
  margin: 0;
}

button {
  color: inherit;
}

.muted {
  color: var(--text-soft);
}

.eyebrow {
  color: var(--color-primary);
  font-size: 0.75rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
CSS

cat > src/styles/layout.css <<'CSS'
.app-shell {
  width: min(100%, 540px);
  min-height: 100vh;
  margin: 0 auto;
  padding: var(--space-4);
  padding-bottom: 96px;
}

.app-content {
  display: grid;
  gap: var(--space-4);
}

.view {
  display: grid;
  gap: var(--space-4);
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4) 0 var(--space-5);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.bottom-nav {
  position: fixed;
  left: 50%;
  bottom: 16px;
  z-index: 20;
  width: min(calc(100% - 24px), 520px);
  transform: translateX(-50%);
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
  padding: 8px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: rgba(16, 27, 23, 0.88);
  backdrop-filter: blur(18px);
  box-shadow: var(--shadow-card);
}

.bottom-nav__item {
  border: 0;
  border-radius: 999px;
  padding: 10px 6px;
  background: transparent;
  color: var(--text-soft);
  font-size: 0.75rem;
  font-weight: 800;
}
CSS

cat > src/styles/components.css <<'CSS'
.card {
  background:
    linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02)),
    var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-5);
}

.hero-card {
  display: grid;
  gap: var(--space-2);
}

.hero-card h2 {
  font-size: clamp(2.2rem, 12vw, 4.3rem);
  letter-spacing: -0.08em;
}

.btn {
  border: 0;
  border-radius: 999px;
  padding: 12px 18px;
  font-weight: 900;
  cursor: pointer;
}

.btn-primary {
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-strong));
  color: #06100a;
}

.btn-ghost {
  border: 1px solid var(--color-border);
  background: rgba(255,255,255,0.06);
  color: var(--text-main);
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 999px;
  padding: 7px 11px;
  font-size: 12px;
  font-weight: 900;
  background: rgba(255,255,255,0.08);
  color: var(--text-soft);
}

.badge-success {
  background: rgba(124, 255, 155, 0.13);
  color: var(--color-primary);
}

.badge-warning {
  background: rgba(255, 209, 102, 0.13);
  color: var(--color-warning);
}

.badge-danger {
  background: rgba(255, 107, 107, 0.13);
  color: var(--color-danger);
}

.stat-card {
  display: grid;
  gap: 6px;
  min-height: 132px;
}

.stat-card__title {
  color: var(--text-soft);
  font-weight: 800;
}

.stat-card__value {
  font-size: 1.6rem;
  letter-spacing: -0.04em;
}

.stat-card__subtitle {
  color: var(--color-muted);
  font-size: 0.85rem;
}

.macro-ring {
  --pct: 0;
  display: grid;
  place-items: center;
  min-height: 132px;
  border-radius: var(--radius-lg);
  background:
    conic-gradient(var(--color-primary) calc(var(--pct) * 1%), rgba(255,255,255,0.08) 0),
    var(--color-surface);
}

.macro-ring__inner {
  display: grid;
  place-items: center;
  width: 86px;
  height: 86px;
  border-radius: 50%;
  background: var(--color-surface);
}

.macro-ring__inner strong {
  font-size: 1.4rem;
}

.macro-ring__inner span {
  color: var(--text-soft);
  font-size: 0.75rem;
  font-weight: 800;
}

.progress {
  height: 10px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255,255,255,0.08);
}

.progress__fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
}

.food-card,
.meal-section,
.recipe-card,
.empty-state {
  display: grid;
  gap: var(--space-3);
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.search-box {
  width: 100%;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 16px 18px;
  background: rgba(255,255,255,0.06);
  color: var(--text-main);
  outline: none;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 92px;
  z-index: 50;
  transform: translateX(-50%);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  padding: 12px 18px;
  background: var(--color-surface-2);
  box-shadow: var(--shadow-card);
}
CSS

cat > src/styles/themes.css <<'CSS'
[data-theme="light"] {
  --color-bg: #f5faf6;
  --color-bg-soft: #eef6f0;
  --color-surface: #ffffff;
  --color-surface-2: #f0f7f2;
  --color-border: rgba(0, 0, 0, 0.08);
  --text-main: #07100d;
  --text-soft: #4a5a51;
}
CSS

cat > src/styles/animations.css <<'CSS'
.card,
.bottom-nav,
.toast {
  animation: softEnter 240ms ease both;
}

@keyframes softEnter {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
  }
}
CSS

cat > src/styles/utilities.css <<'CSS'
.hidden {
  display: none !important;
}

.text-right {
  text-align: right;
}

.full-width {
  width: 100%;
}
CSS

cat > tests/nutrition.test.ts <<'TS'
import { describe, expect, it } from "vitest";
import { macroKcal, scaleNutrients, sumNutrients } from "../src/domain/nutrition";

describe("nutrition domain", () => {
  it("calcula kcal teóricas desde macros", () => {
    expect(macroKcal(180, 210, 62)).toBe(2118);
  });

  it("escala nutrientes por gramos", () => {
    const result = scaleNutrients({
      kcal: 200,
      proteinG: 20,
      carbsG: 10,
      fatG: 8,
      fiberG: 1,
      sodiumMg: 100
    }, 250);

    expect(result.kcal).toBe(500);
    expect(result.proteinG).toBe(50);
  });

  it("suma nutrientes", () => {
    const total = sumNutrients([
      { kcal: 100, proteinG: 10, carbsG: 5, fatG: 2, fiberG: 1, sodiumMg: 10 },
      { kcal: 200, proteinG: 20, carbsG: 15, fatG: 4, fiberG: 2, sodiumMg: 20 }
    ]);

    expect(total.kcal).toBe(300);
    expect(total.proteinG).toBe(30);
  });
});
TS

cat > tests/foodContract.test.ts <<'TS'
import { describe, expect, it } from "vitest";
import { FoodSchema } from "../src/contracts/foodContract";

describe("food contract", () => {
  it("acepta un alimento válido por 100g", () => {
    const now = new Date().toISOString();

    const food = FoodSchema.parse({
      id: "manual-pollo",
      name: "Trutro de pollo cocido",
      source: "manual",
      category: "protein",
      servingBasis: "per_100g",
      rawOrCooked: "cooked",
      nutrientsPer100g: {
        kcal: 229,
        proteinG: 25,
        carbsG: 0,
        fatG: 14,
        fiberG: 0,
        sodiumMg: 90
      },
      confidence: 0.8,
      createdAt: now,
      updatedAt: now
    });

    expect(food.name).toBe("Trutro de pollo cocido");
  });
});
TS

cat > tests/usdaMapper.test.ts <<'TS'
import { describe, expect, it } from "vitest";
import { mapUsdaFoodToInternal } from "../src/integrations/usda/usdaMapper";

describe("usda mapper", () => {
  it("convierte alimento USDA a contrato interno", () => {
    const raw = {
      fdcId: 123,
      description: "Chicken thigh, raw",
      foodNutrients: [
        { nutrientName: "Energy", nutrientNumber: "208", value: 221 },
        { nutrientName: "Protein", nutrientNumber: "203", value: 17 },
        { nutrientName: "Carbohydrate, by difference", nutrientNumber: "205", value: 0 },
        { nutrientName: "Total lipid (fat)", nutrientNumber: "204", value: 16 }
      ]
    };

    const food = mapUsdaFoodToInternal(raw);

    expect(food.id).toBe("usda-123");
    expect(food.nutrientsPer100g.kcal).toBe(221);
  });
});
TS

cat > tests/adherence.test.ts <<'TS'
import { describe, expect, it } from "vitest";
import { evaluateDay } from "../src/domain/adherence";
import { DEFAULT_DAILY_GOALS } from "../src/domain/goals";

describe("adherence", () => {
  it("marca día válido cuando kcal y proteína cumplen", () => {
    const result = evaluateDay({
      kcal: 2150,
      proteinG: 180,
      carbsG: 210,
      fatG: 62,
      fiberG: 20,
      sodiumMg: 1200
    }, DEFAULT_DAILY_GOALS);

    expect(result.status).toBe("in_range");
    expect(result.isValidDay).toBe(true);
  });
});
TS

cat > tests/storage.test.ts <<'TS'
import { describe, expect, it } from "vitest";

describe("storage placeholder", () => {
  it("mantiene suite activa", () => {
    expect(true).toBe(true);
  });
});
TS

cat > tests/recipeContract.test.ts <<'TS'
import { describe, expect, it } from "vitest";
import { RecipeSchema } from "../src/contracts/recipeContract";

describe("recipe contract", () => {
  it("acepta receta vacía inicial", () => {
    const now = new Date().toISOString();

    const recipe = RecipeSchema.parse({
      id: "recipe-1",
      name: "Bowl pollo arroz",
      source: "manual",
      servings: 1,
      ingredients: [],
      createdAt: now,
      updatedAt: now
    });

    expect(recipe.name).toBe("Bowl pollo arroz");
  });
});
TS

echo "============================================================"
echo "NUTRITRACK — ARQUITECTURA COMPLETA CREADA"
echo "============================================================"
echo "Carpeta: $PWD"
echo ""
echo "Ahora ejecuta:"
echo "npm install"
echo "npm run test"
echo "npm run dev"
echo "============================================================"
