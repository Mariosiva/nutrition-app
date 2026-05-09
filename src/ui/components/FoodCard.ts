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
