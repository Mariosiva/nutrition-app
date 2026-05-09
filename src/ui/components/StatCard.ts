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
