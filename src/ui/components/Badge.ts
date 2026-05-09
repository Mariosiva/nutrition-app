export function Badge(label: string, variant: "success" | "warning" | "danger" | "muted" = "muted"): HTMLElement {
  const span = document.createElement("span");
  span.className = "badge badge-" + variant;
  span.textContent = label;
  return span;
}
