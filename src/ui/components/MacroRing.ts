export function MacroRing(label: string, value: number, goal: number): HTMLElement {
  const pct = goal > 0 ? Math.min(100, Math.round((value / goal) * 100)) : 0;
  const el = document.createElement("div");
  el.className = "macro-ring";
  el.style.setProperty("--pct", String(pct));

  const inner = document.createElement("div");
  inner.className = "macro-ring__inner";

  const strong = document.createElement("strong");
  strong.textContent = String(pct) + "%";

  const span = document.createElement("span");
  span.textContent = label;

  inner.append(strong, span);
  el.appendChild(inner);
  return el;
}
