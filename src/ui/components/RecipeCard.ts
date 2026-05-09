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
