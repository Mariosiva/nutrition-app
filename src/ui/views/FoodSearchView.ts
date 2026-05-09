import { hasUsdaKey } from "../../storage/apiKeyVault";
import { getTheMealDbIngredientImage } from "../../integrations/visuals/foodImageResolver";
import { SearchBox } from "../components/SearchBox";
import { EmptyState } from "../components/EmptyState";

function renderPreviewImage(query: string): HTMLElement {
  const box = document.createElement("section");
  box.className = "card food-image-preview";

  const clean = query.trim();

  const title = document.createElement("h3");
  title.textContent = clean ? "Vista visual del ingrediente" : "Imágenes de alimentos";

  const description = document.createElement("p");
  description.className = "muted";
  description.textContent = clean
    ? "USDA se usará para nutrientes. TheMealDB/Open Food Facts/Spoonacular se usarán para imágenes cuando existan."
    : "Escribe un ingrediente para previsualizar una imagen tentativa.";

  box.append(title, description);

  if (clean) {
    const candidate = getTheMealDbIngredientImage(clean, "medium");

    const img = document.createElement("img");
    img.className = "food-image-preview__img";
    img.src = candidate.url;
    img.alt = clean;
    img.loading = "lazy";

    img.addEventListener("error", () => {
      img.remove();
      const fallback = document.createElement("div");
      fallback.className = "food-image-preview__fallback";
      fallback.textContent = "Sin imagen disponible todavía";
      box.appendChild(fallback);
    });

    box.appendChild(img);
  }

  return box;
}

export function renderFoodSearchView(): HTMLElement {
  const view = document.createElement("div");
  view.className = "view";

  const header = document.createElement("section");
  header.className = "card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Búsqueda enriquecida";

  const title = document.createElement("h2");
  title.textContent = "Buscar alimento";

  const description = document.createElement("p");
  description.className = "muted";
  description.textContent = hasUsdaKey()
    ? "USDA está configurado para nutrientes. Las imágenes se resolverán desde TheMealDB, Open Food Facts o Spoonacular cuando existan."
    : "Primero configura USDA en Ajustes para nutrientes. Las imágenes pueden venir de otras fuentes visuales.";

  header.append(eyebrow, title, description);

  const input = SearchBox("Ejemplo: trutro de pollo, arroz cocido, avena");
  const previewSlot = document.createElement("div");
  previewSlot.appendChild(renderPreviewImage(""));

  input.addEventListener("input", () => {
    previewSlot.innerHTML = "";
    previewSlot.appendChild(renderPreviewImage(input.value));
  });

  view.appendChild(header);
  view.appendChild(input);
  view.appendChild(previewSlot);
  view.appendChild(
    EmptyState(
      "Fuentes combinadas",
      "USDA nutriente base; Open Food Facts productos envasados; TheMealDB/Spoonacular imágenes y recetas."
    )
  );

  return view;
}
