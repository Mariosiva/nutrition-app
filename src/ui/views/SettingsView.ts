import {
  API_CONNECTION_DEFINITIONS,
  apiStatusText,
  clearApiConnections,
  getApiConnections,
  isApiConfigured,
  saveApiConnections,
  type ApiConnectionId
} from "../../storage/apiConnectionStore";
import {
  connectGoogleDrive,
  getGoogleDriveBackupStatus,
  restoreBackupFromGoogleDrive,
  syncBackupToGoogleDrive
} from "../../integrations/google/googleDriveSync";

function createInput(
  labelText: string,
  value: string,
  placeholder: string,
  type: "text" | "password" = "password"
): HTMLLabelElement {
  const label = document.createElement("label");
  label.className = "form-field";

  const span = document.createElement("span");
  span.textContent = labelText;

  const input = document.createElement("input");
  input.type = type;
  input.value = value;
  input.placeholder = placeholder;
  input.autocomplete = "off";

  label.append(span, input);
  return label;
}

function getInput(label: HTMLLabelElement): HTMLInputElement {
  return label.querySelector("input") as HTMLInputElement;
}

function statusBadge(id: ApiConnectionId): HTMLElement {
  const def = API_CONNECTION_DEFINITIONS.find((item) => item.id === id);
  const ok = isApiConfigured(id);

  const badge = document.createElement("span");
  badge.className = "badge " + (ok ? "badge-success" : "badge-warning");
  badge.textContent = (def?.name ?? id) + " · " + apiStatusText(id);

  return badge;
}

function renderConnectionOverview(): HTMLElement {
  const card = document.createElement("section");
  card.className = "card api-overview-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Centro API";

  const title = document.createElement("h2");
  title.textContent = "Conexiones disponibles";

  const description = document.createElement("p");
  description.className = "muted";
  description.textContent =
    "Aquí ves a qué se conecta la app: comida, recetas, precios y sincronización. Las claves quedan solo en este dispositivo/PWA.";

  const grid = document.createElement("div");
  grid.className = "api-grid";

  for (const def of API_CONNECTION_DEFINITIONS) {
    const item = document.createElement("article");
    item.className = "api-card";

    const badge = document.createElement("span");
    badge.className = "badge " + (isApiConfigured(def.id) ? "badge-success" : "badge-warning");
    badge.textContent = apiStatusText(def.id);

    const name = document.createElement("strong");
    name.textContent = def.name;

    const group = document.createElement("p");
    group.className = "api-card__group";
    group.textContent = def.group.toUpperCase();

    const desc = document.createElement("p");
    desc.className = "muted";
    desc.textContent = def.description;

    item.append(badge, name, group, desc);
    grid.appendChild(item);
  }

  card.append(eyebrow, title, description, grid);
  return card;
}

function renderApiKeyForm(): HTMLElement {
  const settings = getApiConnections();

  const form = document.createElement("form");
  form.className = "card settings-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Claves locales";

  const title = document.createElement("h2");
  title.textContent = "Configurar APIs";

  const description = document.createElement("p");
  description.className = "muted";
  description.textContent =
    "TheMealDB, Open Food Facts, Open Prices y MercadoLibre Chile funcionan sin clave. USDA, Spoonacular, Edamam y otras pueden requerir clave.";

  const usda = createInput("USDA FoodData Central API Key", settings.usdaApiKey, "FoodData Central key");
  const nutritionixId = createInput("Nutritionix APP ID", settings.nutritionixAppId, "Opcional", "text");
  const nutritionixKey = createInput("Nutritionix API Key", settings.nutritionixApiKey, "Opcional");
  const calorieNinjas = createInput("CalorieNinjas API Key", settings.calorieNinjasApiKey, "Opcional");
  const spoonacular = createInput("Spoonacular API Key", settings.spoonacularApiKey, "Recetas por ingredientes");
  const edamamId = createInput("Edamam APP ID", settings.edamamAppId, "Opcional", "text");
  const edamamKey = createInput("Edamam APP KEY", settings.edamamAppKey, "Opcional");
  const tasty = createInput("Tasty / RapidAPI Key", settings.tastyRapidApiKey, "Opcional");
  const serpapi = createInput("SerpApi Key", settings.serpApiKey, "Google Shopping opcional");
  const googleClientId = createInput("Google OAuth Client ID", settings.googleClientId, "xxxx.apps.googleusercontent.com", "text");

  const status = document.createElement("div");
  status.className = "status-row";
  status.append(
    statusBadge("usda"),
    statusBadge("themealdb"),
    statusBadge("spoonacular"),
    statusBadge("edamam"),
    statusBadge("google_drive"),
    statusBadge("mercadolibre_chile"),
    statusBadge("open_food_facts"),
    statusBadge("open_prices")
  );

  const actions = document.createElement("div");
  actions.className = "settings-actions";

  const save = document.createElement("button");
  save.className = "btn btn-primary";
  save.type = "submit";
  save.textContent = "Guardar conexiones";

  const clear = document.createElement("button");
  clear.className = "btn btn-ghost";
  clear.type = "button";
  clear.textContent = "Borrar claves";

  actions.append(save, clear);

  const note = document.createElement("p");
  note.className = "muted";
  note.textContent =
    "Las claves no se suben al repo ni al backup de Drive. Se quedan en localStorage del dispositivo.";

  form.append(
    eyebrow,
    title,
    description,
    status,
    usda,
    nutritionixId,
    nutritionixKey,
    calorieNinjas,
    spoonacular,
    edamamId,
    edamamKey,
    tasty,
    serpapi,
    googleClientId,
    actions,
    note
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    saveApiConnections({
      usdaApiKey: getInput(usda).value,
      nutritionixAppId: getInput(nutritionixId).value,
      nutritionixApiKey: getInput(nutritionixKey).value,
      calorieNinjasApiKey: getInput(calorieNinjas).value,
      spoonacularApiKey: getInput(spoonacular).value,
      edamamAppId: getInput(edamamId).value,
      edamamAppKey: getInput(edamamKey).value,
      tastyRapidApiKey: getInput(tasty).value,
      serpApiKey: getInput(serpapi).value,
      googleClientId: getInput(googleClientId).value
    });

    window.alert("Conexiones guardadas localmente.");
  });

  clear.addEventListener("click", () => {
    const ok = window.confirm("¿Borrar todas las claves locales?");
    if (!ok) return;
    clearApiConnections();
    window.alert("Claves borradas.");
  });

  return form;
}

function renderGoogleDrivePanel(): HTMLElement {
  const card = document.createElement("section");
  card.className = "card settings-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Google Drive Sync";

  const title = document.createElement("h2");
  title.textContent = "Backup en la nube";

  const description = document.createElement("p");
  description.className = "muted";
  description.textContent =
    "Usa Drive appDataFolder para subir/restaurar datos de la app. No guarda API keys.";

  const status = document.createElement("p");
  status.className = "muted";
  status.textContent = "Configura Google OAuth Client ID arriba, guarda y luego conecta Drive.";

  const actions = document.createElement("div");
  actions.className = "settings-actions";

  const connect = document.createElement("button");
  connect.className = "btn btn-primary";
  connect.type = "button";
  connect.textContent = "Conectar Drive";

  const upload = document.createElement("button");
  upload.className = "btn btn-primary";
  upload.type = "button";
  upload.textContent = "Subir backup";

  const restore = document.createElement("button");
  restore.className = "btn btn-ghost";
  restore.type = "button";
  restore.textContent = "Restaurar backup";

  const check = document.createElement("button");
  check.className = "btn btn-ghost";
  check.type = "button";
  check.textContent = "Ver estado";

  actions.append(connect, upload, restore, check);

  connect.addEventListener("click", async () => {
    try {
      status.textContent = "Conectando...";
      const result = await connectGoogleDrive();
      status.textContent = result.message;
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : "Error conectando Drive.";
    }
  });

  upload.addEventListener("click", async () => {
    try {
      status.textContent = "Subiendo backup...";
      const result = await syncBackupToGoogleDrive();
      status.textContent = result.file?.modifiedTime
        ? `${result.message} Última modificación: ${result.file.modifiedTime}`
        : result.message;
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : "Error subiendo backup.";
    }
  });

  restore.addEventListener("click", async () => {
    const ok = window.confirm("Esto reemplazará datos locales por el backup de Drive. ¿Continuar?");
    if (!ok) return;

    try {
      status.textContent = "Restaurando...";
      const result = await restoreBackupFromGoogleDrive();
      status.textContent = result.message;
      window.alert("Backup restaurado. Recarga la app.");
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : "Error restaurando backup.";
    }
  });

  check.addEventListener("click", async () => {
    try {
      status.textContent = "Consultando Drive...";
      const result = await getGoogleDriveBackupStatus();
      status.textContent = result.file?.modifiedTime
        ? `${result.message} Última modificación: ${result.file.modifiedTime}`
        : result.message;
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : "Error consultando Drive.";
    }
  });

  card.append(eyebrow, title, description, actions, status);
  return card;
}

export function renderSettingsView(): HTMLElement {
  const view = document.createElement("div");
  view.className = "view settings-view";

  const intro = document.createElement("section");
  intro.className = "card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Ajustes";

  const title = document.createElement("h2");
  title.textContent = "Panel de conexiones";

  const description = document.createElement("p");
  description.className = "muted";
  description.textContent =
    "Desde aquí controlas comida, recetas, precios y Google Drive. Así sabes exactamente a qué está conectada la app.";

  intro.append(eyebrow, title, description);

  view.append(intro, renderConnectionOverview(), renderApiKeyForm(), renderGoogleDrivePanel());

  return view;
}
