import type { AppRoute } from "../../app/appState";
import { routeIconSvg } from "./VisualSystem";

const items: Array<[string, AppRoute]> = [
  ["Hoy", "today"],
  ["Plan", "plan"],
  ["Buscar", "search"],
  ["Registro", "log"],
  ["Recetas", "recipes"],
  ["Progreso", "progress"],
  ["Compras", "shopping"],
  ["Ajustes", "settings"]
];

export function renderBottomNav(
  currentRoute: AppRoute,
  onNavigate: (route: AppRoute) => void
): HTMLElement {
  const nav = document.createElement("nav");
  nav.className = "bottom-nav bottom-nav-v2";
  nav.setAttribute("aria-label", "Navegación principal");

  for (const [label, route] of items) {
    const button = document.createElement("button");
    button.className = "bottom-nav-v2__item";

    if (route === currentRoute) {
      button.classList.add("is-active");
      button.setAttribute("aria-current", "page");
    }

    button.dataset.route = route;

    const icon = document.createElement("span");
    icon.className = "bottom-nav-v2__icon";
    icon.innerHTML = routeIconSvg(route);

    const text = document.createElement("span");
    text.className = "bottom-nav-v2__label";
    text.textContent = label;

    button.append(icon, text);
    button.addEventListener("click", () => onNavigate(route));

    nav.appendChild(button);
  }

  return nav;
}
