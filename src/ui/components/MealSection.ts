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
