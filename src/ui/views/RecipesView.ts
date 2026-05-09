import {
  getApiConnections,
  isApiConfigured
} from "../../storage/apiConnectionStore";
import {
  searchDietRecipesAcrossApis,
  type DietRecipeResult
} from "../../integrations/recipes/dietRecipeAggregator";

function sourceBadge(recipe: DietRecipeResult): HTMLElement {
  const badge = document.createElement("span");
  badge.className = "badge badge-success";
  badge.textContent = recipe.source + " · " + recipe.recipeCoveragePct + "% match";
  return badge;
}

function renderRecipeCard(recipe: DietRecipeResult): HTMLElement {
  const card = document.createElement("article");
  card.className = "card rich-recipe-card";

  if (recipe.image) {
    const img = document.createElement("img");
    img.className = "rich-recipe-card__img";
    img.src = recipe.image;
    img.alt = recipe.title;
    img.loading = "lazy";
    card.appendChild(img);
  }

  const title = document.createElement("h3");
  title.textContent = recipe.title;

  const used = document.createElement("p");
  used.className = "muted";
  used.textContent = "Usa: " + (recipe.usedIngredients.slice(0, 8).join(", ") || "sin datos");

  const missing = document.createElement("p");
  missing.className = recipe.missingIngredients.length ? "muted recipe-missing" : "muted";
  missing.textContent = recipe.missingIngredients.length
    ? "Falta: " + recipe.missingIngredients.slice(0, 8).join(", ")
    : "No faltan ingredientes principales detectados.";

  const actions = document.createElement("div");
  actions.className = "settings-actions";

  if (recipe.url) {
    const open = document.createElement("button");
    open.className = "btn btn-ghost";
    open.textContent = "Ver receta";
    open.addEventListener("click", () => {
      window.open(recipe.url, "_blank", "noopener,noreferrer");
    });
    actions.appendChild(open);
  }

  card.append(sourceBadge(recipe), title, used, missing, actions);

  return card;
}

function renderApiSummary(): HTMLElement {
  const settings = getApiConnections();

  const card = document.createElement("section");
  card.className = "card api-summary-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "APIs de recetas";

  const title = document.createElement("h2");
  title.textContent = "Fuentes conectadas";

  const status = document.createElement("div");
  status.className = "status-row";

  const sources = [
    ["TheMealDB", "Sin clave", true],
    ["Spoonacular", settings.spoonacularApiKey ? "Configurado" : "Pendiente", isApiConfigured("spoonacular")],
    ["Edamam", settings.edamamAppId && settings.edamamAppKey ? "Configurado" : "Pendiente", isApiConfigured("edamam")],
    ["Tasty/RapidAPI", settings.tastyRapidApiKey ? "Preparado" : "Pendiente", isApiConfigured("tasty")]
  ] as const;

  for (const [name, text, ok] of sources) {
    const badge = document.createElement("span");
    badge.className = "badge " + (ok ? "badge-success" : "badge-warning");
    badge.textContent = name + " · " + text;
    status.appendChild(badge);
  }

  card.append(eyebrow, title, status);
  return card;
}

export function renderRecipesView(): HTMLElement {
  const view = document.createElement("div");
  view.className = "view recipes-view";

  const header = document.createElement("section");
  header.className = "card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Recetas sanas con imágenes";

  const title = document.createElement("h2");
  title.textContent = "Busca recetas con tus ingredientes";

  const description = document.createElement("p");
  description.className = "muted";
  description.textContent =
    "TheMealDB funciona sin clave. Spoonacular y Edamam se activan desde Ajustes. Las recetas se muestran con imagen cuando la API la entrega.";

  header.append(eyebrow, title, description);

  const form = document.createElement("form");
  form.className = "card recipe-search-form";

  const label = document.createElement("label");
  label.className = "form-field";

  const labelText = document.createElement("span");
  labelText.textContent = "Ingredientes disponibles";

  const textarea = document.createElement("textarea");
  textarea.className = "ingredients-textarea";
  textarea.rows = 7;
  textarea.placeholder = "Ejemplo:\npollo\narroz\npapa\nhuevo\navena";

  label.append(labelText, textarea);

  const thresholdLabel = document.createElement("label");
  thresholdLabel.className = "form-field";

  const thresholdText = document.createElement("span");
  thresholdText.textContent = "Match mínimo: 70%";

  const threshold = document.createElement("input");
  threshold.type = "range";
  threshold.min = "40";
  threshold.max = "100";
  threshold.value = "70";

  threshold.addEventListener("input", () => {
    thresholdText.textContent = "Match mínimo: " + threshold.value + "%";
  });

  thresholdLabel.append(thresholdText, threshold);

  const button = document.createElement("button");
  button.className = "btn btn-primary";
  button.type = "submit";
  button.textContent = "Buscar recetas";

  form.append(label, thresholdLabel, button);

  const results = document.createElement("section");
  results.className = "recipe-results";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    results.innerHTML = "";

    const loading = document.createElement("article");
    loading.className = "card";
    loading.innerHTML = "<p class='eyebrow'>Buscando</p><p class='muted'>Consultando APIs de recetas...</p>";
    results.appendChild(loading);

    try {
      const recipes = await searchDietRecipesAcrossApis(textarea.value, Number(threshold.value));
      results.innerHTML = "";

      if (recipes.length === 0) {
        const empty = document.createElement("article");
        empty.className = "card";
        empty.innerHTML = "<p class='eyebrow'>Sin resultados suficientes</p><p class='muted'>Baja el match mínimo, agrega más ingredientes o configura Spoonacular/Edamam en Ajustes.</p>";
        results.appendChild(empty);
        return;
      }

      for (const recipe of recipes.slice(0, 18)) {
        results.appendChild(renderRecipeCard(recipe));
      }
    } catch (error) {
      results.innerHTML = "";
      const err = document.createElement("article");
      err.className = "card";
      const msg = error instanceof Error ? error.message : "Error desconocido.";
      err.innerHTML = "<p class='eyebrow'>Error</p><p class='muted'></p>";
      err.querySelector("p.muted")!.textContent = msg;
      results.appendChild(err);
    }
  });

  view.append(header, renderApiSummary(), form, results);

  return view;
}
