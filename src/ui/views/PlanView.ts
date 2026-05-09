import {
  calculatePlanLine,
  planSummaryText,
  summarizeMealPlanPurchases,
  type MealPlan,
  type MealPlanItem,
  type PlanUnit,
  type PriceBasis
} from "../../domain/mealPlan";
import { formatClp } from "../../domain/shoppingList";
import {
  addMealPlanItem,
  archiveActiveMealPlan,
  clearActiveMealPlanItems,
  deleteMealPlanItem,
  getActiveMealPlan,
  updateMealPlanMeta
} from "../../storage/mealPlanStore";
import { addShoppingPlanItem } from "../../storage/shoppingStore";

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

function createSelect(labelText: string, options: Array<[string, string]>, value: string): HTMLLabelElement {
  const label = document.createElement("label");
  label.className = "form-field";
  const span = document.createElement("span");
  span.textContent = labelText;
  const select = document.createElement("select");

  for (const [optionValue, optionLabel] of options) {
    const option = document.createElement("option");
    option.value = optionValue;
    option.textContent = optionLabel;
    select.appendChild(option);
  }

  select.value = value;
  label.append(span, select);
  return label;
}

function getInput(label: HTMLLabelElement): HTMLInputElement {
  return label.querySelector("input") as HTMLInputElement;
}

function getSelect(label: HTMLLabelElement): HTMLSelectElement {
  return label.querySelector("select") as HTMLSelectElement;
}

function renderPlanHeader(plan: MealPlan, onChange: () => void): HTMLElement {
  const form = document.createElement("form");
  form.className = "card plan-header-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Planificación";

  const title = document.createElement("h2");
  title.textContent = "Plan semanal o quincenal";

  const description = document.createElement("p");
  description.className = "muted";
  description.textContent = "Planifica lo que comerás, calcula cuánto comprar y evita sobrecompra.";

  const name = createInput("Nombre del plan", "text", plan.name, "Ej: Semana alta proteína");
  const duration = createSelect("Duración", [["7", "7 días"], ["14", "14 días"]], String(plan.durationDays));

  const button = document.createElement("button");
  button.className = "btn btn-primary";
  button.type = "submit";
  button.textContent = "Guardar plan";

  form.append(eyebrow, title, description, name, duration, button);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    updateMealPlanMeta(getInput(name).value, getSelect(duration).value === "14" ? 14 : 7);
    onChange();
  });

  return form;
}

function renderAddItemForm(plan: MealPlan, onChange: () => void): HTMLElement {
  const form = document.createElement("form");
  form.className = "card plan-item-form";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Ingrediente planificado";

  const title = document.createElement("h2");
  title.textContent = "Agregar alimento al plan";

  const name = createInput("Alimento que comerás", "text", "", "Ej: trutro de pollo cocido");
  const qty = createInput("Cantidad por uso", "number", "", "Ej: 350");
  const unit = createSelect("Unidad planificada", [["g", "gramos"], ["kg", "kilos"], ["unit", "unidades"]], "g");
  const uses = createInput("Veces dentro del plan", "number", String(plan.durationDays), "Ej: 7");
  const purchaseName = createInput("Nombre para comprar", "text", "", "Ej: trutro de pollo crudo");
  const factor = createInput("Factor compra", "number", "1", "Ej: 1.30 si compras crudo y comes cocido");
  const packageSize = createInput("Tamaño paquete opcional", "number", "", "Ej: 1000 g o 30 unidades");
  const price = createInput("Precio referencia CLP", "number", "", "Ej: 2990");
  const priceBasis = createSelect("Precio corresponde a", [["kg", "precio por kg"], ["unit", "precio por unidad"], ["package", "precio por paquete"]], "kg");
  const notes = createInput("Notas", "text", "", "Ej: Lider, oferta, congelado");

  const help = document.createElement("p");
  help.className = "muted";
  help.textContent = "El factor compra evita errores crudo/cocido. Ejemplo: 300 g cocido puede requerir 390 g crudo usando 1.30.";

  const button = document.createElement("button");
  button.className = "btn btn-primary";
  button.type = "submit";
  button.textContent = "Agregar al plan";

  form.append(eyebrow, title, name, qty, unit, uses, purchaseName, factor, packageSize, price, priceBasis, notes, help, button);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const itemName = getInput(name).value.trim();
    const plannedQtyPerUse = Number(getInput(qty).value);
    const usesInPlan = Number(getInput(uses).value);

    if (!itemName || !Number.isFinite(plannedQtyPerUse) || plannedQtyPerUse <= 0 || !Number.isFinite(usesInPlan) || usesInPlan <= 0) {
      window.alert("Completa alimento, cantidad y veces de uso.");
      return;
    }

    addMealPlanItem({
      name: itemName,
      plannedQtyPerUse,
      plannedUnit: getSelect(unit).value as PlanUnit,
      usesInPlan,
      purchaseName: getInput(purchaseName).value.trim() || itemName,
      purchaseFactor: Number(getInput(factor).value || 1),
      packageSize: getInput(packageSize).value ? Number(getInput(packageSize).value) : undefined,
      priceReferenceClp: getInput(price).value ? Number(getInput(price).value) : undefined,
      priceBasis: getSelect(priceBasis).value as PriceBasis,
      notes: getInput(notes).value || undefined
    });

    onChange();
  });

  return form;
}

function renderPlanItemRow(item: MealPlanItem, onChange: () => void): HTMLElement {
  const line = calculatePlanLine(item);

  const row = document.createElement("article");
  row.className = "plan-row";

  const info = document.createElement("div");

  const title = document.createElement("strong");
  title.textContent = line.purchaseName;

  const detail = document.createElement("p");
  detail.className = "muted";
  detail.textContent = `Plan consume ${line.plannedTotalDisplay} · comprar ${line.buyDisplay} · estimado ${formatClp(line.estimatedCostClp)}`;

  const warning = document.createElement("p");
  warning.className = line.warning ? "muted plan-warning" : "muted";
  warning.textContent = line.warning || (item.notes ? item.notes : "Sin advertencias.");

  info.append(title, detail, warning);

  const button = document.createElement("button");
  button.className = "btn btn-ghost";
  button.type = "button";
  button.textContent = "Quitar";
  button.addEventListener("click", () => {
    deleteMealPlanItem(item.id);
    onChange();
  });

  row.append(info, button);
  return row;
}

function addPlanToShoppingList(plan: MealPlan): void {
  const summary = summarizeMealPlanPurchases(plan);

  for (const line of summary.lines) {
    addShoppingPlanItem({
      query: line.purchaseName,
      name: line.purchaseName,
      neededQty: line.unit === "kg" ? line.buyBaseQty / 1000 : line.buyBaseQty,
      neededUnit: line.unit,
      packageGrams: line.unit === "unit" ? undefined : line.buyBaseQty,
      estimatedCostClp: line.estimatedCostClp,
      notes: `Creado desde plan ${plan.name}. Plan consume ${line.plannedTotalDisplay}. Comprar ${line.buyDisplay}. ${line.warning || ""}`,
      selectedCandidate: line.estimatedCostClp > 0
        ? {
            id: "plan-" + line.itemId,
            title: line.purchaseName,
            priceClp: line.estimatedCostClp,
            currencyId: "CLP",
            source: "manual",
            priceBasis: "package",
            observedAt: new Date().toISOString()
          }
        : undefined
    });
  }
}

function renderPlanSummary(plan: MealPlan, onChange: () => void): HTMLElement {
  const summary = summarizeMealPlanPurchases(plan);

  const card = document.createElement("section");
  card.className = "card plan-summary-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Resumen de compra";

  const title = document.createElement("h2");
  title.textContent = formatClp(summary.totalEstimatedClp);

  const subtitle = document.createElement("p");
  subtitle.className = "muted";
  subtitle.textContent = `Costo referencial por día: ${formatClp(summary.costPerDayClp)} · ${summary.lines.length} alimentos · ${summary.itemsWithoutPrice} sin precio`;

  const actions = document.createElement("div");
  actions.className = "settings-actions";

  const addToShopping = document.createElement("button");
  addToShopping.className = "btn btn-primary";
  addToShopping.type = "button";
  addToShopping.textContent = "Agregar a lista de compras";

  const copy = document.createElement("button");
  copy.className = "btn btn-ghost";
  copy.type = "button";
  copy.textContent = "Copiar plan";

  const archive = document.createElement("button");
  archive.className = "btn btn-ghost";
  archive.type = "button";
  archive.textContent = "Guardar historial";

  const clear = document.createElement("button");
  clear.className = "btn btn-ghost";
  clear.type = "button";
  clear.textContent = "Vaciar plan";

  actions.append(addToShopping, copy, archive, clear);

  const list = document.createElement("div");
  list.className = "plan-list";

  if (plan.items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "Aún no agregas alimentos al plan.";
    list.appendChild(empty);
  }

  for (const item of plan.items) list.appendChild(renderPlanItemRow(item, onChange));

  addToShopping.addEventListener("click", () => {
    if (plan.items.length === 0) {
      window.alert("Primero agrega alimentos al plan.");
      return;
    }

    addPlanToShoppingList(plan);
    window.alert("Plan agregado a la lista de compras.");
  });

  copy.addEventListener("click", async () => {
    await navigator.clipboard.writeText(planSummaryText(plan));
    window.alert("Plan copiado.");
  });

  archive.addEventListener("click", () => {
    archiveActiveMealPlan();
    window.alert("Plan guardado en historial.");
  });

  clear.addEventListener("click", () => {
    if (!window.confirm("¿Vaciar todos los alimentos del plan?")) return;
    clearActiveMealPlanItems();
    onChange();
  });

  card.append(eyebrow, title, subtitle, actions, list);
  return card;
}

export function renderPlanView(): HTMLElement {
  let plan = getActiveMealPlan();
  const view = document.createElement("div");
  view.className = "view plan-view";

  function repaint(): void {
    plan = getActiveMealPlan();
    view.innerHTML = "";

    const intro = document.createElement("section");
    intro.className = "card";

    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "Control de compra";

    const title = document.createElement("h2");
    title.textContent = "Plan → compra exacta";

    const description = document.createElement("p");
    description.className = "muted";
    description.textContent = "Planifica, calcula cuánto comprar y evita sobrecompra que después te lleve a comer de más.";

    intro.append(eyebrow, title, description);

    view.append(intro, renderPlanHeader(plan, repaint), renderAddItemForm(plan, repaint), renderPlanSummary(plan, repaint));
  }

  repaint();
  return view;
}
