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
