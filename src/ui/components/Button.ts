export function Button(label: string, variant: "primary" | "ghost" = "primary"): HTMLButtonElement {
  const button = document.createElement("button");
  button.className = "btn " + (variant === "primary" ? "btn-primary" : "btn-ghost");
  button.textContent = label;
  return button;
}
