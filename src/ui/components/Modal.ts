export function Modal(title: string, body: HTMLElement): HTMLElement {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";

  const modal = document.createElement("section");
  modal.className = "modal card";

  const heading = document.createElement("h2");
  heading.textContent = title;

  modal.append(heading, body);
  overlay.appendChild(modal);

  return overlay;
}
