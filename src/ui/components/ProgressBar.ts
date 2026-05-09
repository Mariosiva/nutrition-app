export function ProgressBar(value: number, goal: number): HTMLElement {
  const pct = goal > 0 ? Math.min(100, Math.round((value / goal) * 100)) : 0;
  const el = document.createElement("div");
  el.className = "progress";

  const fill = document.createElement("div");
  fill.className = "progress__fill";
  fill.style.width = String(pct) + "%";

  el.appendChild(fill);
  return el;
}
