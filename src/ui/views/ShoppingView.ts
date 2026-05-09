import {
  addShoppingPlanItem,
  clearShoppingPlan,
  deleteShoppingPlanItem,
  getShoppingPlanItems,
  rememberPriceCandidates
} from "../../storage/shoppingStore";
import {
  estimateItemCostClp,
  formatClp,
  summarizeShoppingList,
  type OnlinePriceCandidate,
  type ShoppingPlanItem
} from "../../domain/shoppingList";
import { searchMercadoLibreChilePrices } from "../../integrations/prices/mercadoLibreChileClient";

function createInput(labelText: string, type: string, value = "", placeholder = ""): HTMLLabelElement {
  const label = document.createElement("label");
  label.className = "form-field";
  const span = document.createElement("span");
  span.textContent = labelText;
  const input = document.createElement("input");
  input.type = type;
  input.value = value;
  input.placeholder = placeholder;
  label.append(span, input);
  return label;
}

function getInput(label: HTMLLabelElement): HTMLInputElement {
  return label.querySelector("input") as HTMLInputElement;
}

function renderPriceCandidate(
  candidate: OnlinePriceCandidate,
  query: string,
  neededQty: number,
  neededUnit: "g" | "kg" | "unit",
  onAdded: () => void
): HTMLElement {
  const card = document.createElement("article");
  card.className = "card price-candidate-card";

  if (candidate.imageUrl) {
    const img = document.createElement("img");
    img.className = "price-candidate-card__img";
    img.src = candidate.imageUrl;
    img.alt = candidate.title;
    img.loading = "lazy";
    card.appendChild(img);
  }

  const body = document.createElement("div");
  body.className = "price-candidate-card__body";

  const source = document.createElement("span");
  source.className = "badge badge-warning";
  source.textContent = "Referencia online";

  const title = document.createElement("h3");
  title.textContent = candidate.title;

  const price = document.createElement("strong");
  price.className = "price-candidate-card__price";
  price.textContent = formatClp(candidate.priceClp);

  const meta = document.createElement("p");
  meta.className = "muted";
  meta.textContent = candidate.pricePerKgClp
    ? `Estimado: ${formatClp(candidate.pricePerKgClp)} por kg · paquete detectado ${candidate.packageGrams} g`
    : "Precio referencial. Confirma tamaño, envío y vigencia.";

  const addButton = document.createElement("button");
  addButton.className = "btn btn-primary";
  addButton.type = "button";
  addButton.textContent = "Agregar referencia";

  addButton.addEventListener("click", () => {
    addShoppingPlanItem({
      query,
      name: candidate.title,
      neededQty,
      neededUnit,
      packageGrams: candidate.packageGrams,
      selectedCandidate: candidate,
      notes: "Precio online referencial, no necesariamente precio real de supermercado."
    });

    onAdded();
  });

  body.append(source, title, price, meta, addButton);
  card.appendChild(body);
  return card;
}

function renderShoppingSummary(items: ShoppingPlanItem[], onChange: () => void): HTMLElement {
  const summary = summarizeShoppingList(items);

  const card = document.createElement("section");
  card.className = "card shopping-summary-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Lista de compras";

  const title = document.createElement("h2");
  title.textContent = formatClp(summary.totalEstimatedClp);

  const meta = document.createElement("p");
  meta.className = "muted";
  meta.textContent = `${summary.items.length} productos · ${summary.itemsWithPrice} con precio · ${summary.itemsWithoutPrice} sin precio`;

  const actions = document.createElement("div");
  actions.className = "settings-actions";

  const copyButton = document.createElement("button");
  copyButton.className = "btn btn-primary";
  copyButton.type = "button";
  copyButton.textContent = "Copiar lista";

  const clearButton = document.createElement("button");
  clearButton.className = "btn btn-ghost";
  clearButton.type = "button";
  clearButton.textContent = "Vaciar lista";

  actions.append(copyButton, clearButton);

  const list = document.createElement("div");
  list.className = "shopping-list";

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "Todavía no hay productos en la lista.";
    list.appendChild(empty);
  }

  for (const item of items) {
    const row = document.createElement("article");
    row.className = "shopping-row";

    const info = document.createElement("div");

    const strong = document.createElement("strong");
    strong.textContent = item.name;

    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = `${item.neededQty} ${item.neededUnit} · estimado ${formatClp(estimateItemCostClp(item))}`;

    info.append(strong, p);

    const del = document.createElement("button");
    del.className = "btn btn-ghost";
    del.textContent = "Quitar";
    del.addEventListener("click", () => {
      deleteShoppingPlanItem(item.id);
      onChange();
    });

    row.append(info, del);
    list.appendChild(row);
  }

  copyButton.addEventListener("click", async () => {
    const text = [
      "NutriTrack — Lista de compras",
      "Total estimado: " + formatClp(summary.totalEstimatedClp),
      "",
      ...items.map((item) => `- ${item.name} | ${item.neededQty} ${item.neededUnit} | ${formatClp(estimateItemCostClp(item))}`)
    ].join("\n");

    await navigator.clipboard.writeText(text);
    window.alert("Lista copiada.");
  });

  clearButton.addEventListener("click", () => {
    if (!window.confirm("¿Vaciar lista de compras?")) return;
    clearShoppingPlan();
    onChange();
  });

  card.append(eyebrow, title, meta, actions, list);
  return card;
}

export function renderShoppingView(): HTMLElement {
  const view = document.createElement("div");
  view.className = "view shopping-view";

  let items = getShoppingPlanItems();

  function repaintSummary(): void {
    items = getShoppingPlanItems();
    summarySlot.innerHTML = "";
    summarySlot.appendChild(renderShoppingSummary(items, repaintSummary));
  }

  const header = document.createElement("section");
  header.className = "card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Compras";

  const title = document.createElement("h2");
  title.textContent = "Lista conectada al plan";

  const description = document.createElement("p");
  description.className = "muted";
  description.textContent = "Aquí aparecen los productos agregados desde Plan. También puedes buscar precios online solo como referencia.";

  header.append(eyebrow, title, description);

  const form = document.createElement("form");
  form.className = "card shopping-search-form";

  const query = createInput("Buscar referencia online", "search", "", "Ej: arroz 1kg, avena, atún");
  const neededQty = createInput("Cantidad", "number", "1000", "Ej: 1000");

  const unitLabel = document.createElement("label");
  unitLabel.className = "form-field";
  const span = document.createElement("span");
  span.textContent = "Unidad";
  const select = document.createElement("select");
  select.innerHTML = `
    <option value="g">gramos</option>
    <option value="kg">kilos</option>
    <option value="unit">unidades</option>
  `;
  unitLabel.append(span, select);

  const button = document.createElement("button");
  button.className = "btn btn-primary";
  button.type = "submit";
  button.textContent = "Buscar precio referencia";

  const note = document.createElement("p");
  note.className = "muted";
  note.textContent = "Los precios online son referenciales. Para Lider, lo ideal es ingresar tu precio real en Plan.";

  form.append(query, neededQty, unitLabel, button, note);

  const resultsSlot = document.createElement("section");
  resultsSlot.className = "shopping-results";

  const summarySlot = document.createElement("section");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const q = getInput(query).value.trim();
    const qty = Number(getInput(neededQty).value);
    const unit = select.value === "kg" ? "kg" : select.value === "unit" ? "unit" : "g";

    resultsSlot.innerHTML = "";

    if (!q) {
      const err = document.createElement("article");
      err.className = "card";
      err.innerHTML = "<p class='muted'>Escribe un producto para buscar.</p>";
      resultsSlot.appendChild(err);
      return;
    }

    const loading = document.createElement("article");
    loading.className = "card";
    loading.innerHTML = "<p class='eyebrow'>Buscando</p><p class='muted'>Consultando referencia online...</p>";
    resultsSlot.appendChild(loading);

    try {
      const candidates = await searchMercadoLibreChilePrices(q, 12);
      rememberPriceCandidates(candidates);

      resultsSlot.innerHTML = "";

      if (candidates.length === 0) {
        const empty = document.createElement("article");
        empty.className = "card";
        empty.innerHTML = "<p class='muted'>No encontré resultados.</p>";
        resultsSlot.appendChild(empty);
        return;
      }

      for (const candidate of candidates) {
        resultsSlot.appendChild(renderPriceCandidate(candidate, q, qty, unit, repaintSummary));
      }
    } catch (error) {
      resultsSlot.innerHTML = "";
      const err = document.createElement("article");
      err.className = "card";
      const message = error instanceof Error ? error.message : "Error desconocido";
      err.innerHTML = "<p class='eyebrow'>Error</p><p class='muted'></p>";
      err.querySelector("p.muted")!.textContent = message;
      resultsSlot.appendChild(err);
    }
  });

  view.append(header, summarySlot, form, resultsSlot);
  repaintSummary();

  return view;
}
