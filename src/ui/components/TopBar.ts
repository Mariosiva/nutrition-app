import { renderBrandMark } from "./VisualSystem";

export function renderTopBar(): HTMLElement {
  const header = document.createElement("header");
  header.className = "top-bar top-bar-v2";

  const left = document.createElement("div");
  left.className = "top-bar-v2__brand";

  const mark = renderBrandMark();

  const text = document.createElement("div");
  text.className = "top-bar-v2__text";

  const eyebrow = document.createElement("span");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Plan Sergio";

  const title = document.createElement("strong");
  title.textContent = "NutriTrack";

  text.append(eyebrow, title);
  left.append(mark, text);

  const status = document.createElement("span");
  status.className = "badge badge-success top-bar-v2__status";
  status.textContent = "Base creada";

  header.append(left, status);

  return header;
}
