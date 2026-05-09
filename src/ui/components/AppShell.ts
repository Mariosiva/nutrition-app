import type { AppRoute } from "../../app/appState";
import { renderTopBar } from "./TopBar";
import { renderBottomNav } from "./BottomNav";
import { applyRouteVisualPolish, renderPageHero } from "./VisualSystem";
import { renderTodayView } from "../views/TodayView";
import { renderPlanView } from "../views/PlanView";
import { renderFoodSearchView } from "../views/FoodSearchView";
import { renderLogView } from "../views/LogView";
import { renderRecipesView } from "../views/RecipesView";
import { renderProgressView } from "../views/ProgressView";
import { renderShoppingView } from "../views/ShoppingView";
import { renderSettingsView } from "../views/SettingsView";

function renderRoute(route: AppRoute): HTMLElement {
  switch (route) {
    case "today":
      return renderTodayView();
    case "plan":
      return renderPlanView();
    case "search":
      return renderFoodSearchView();
    case "log":
      return renderLogView();
    case "recipes":
      return renderRecipesView();
    case "progress":
      return renderProgressView();
    case "shopping":
      return renderShoppingView();
    case "settings":
      return renderSettingsView();
    default:
      return renderTodayView();
  }
}

export function renderAppShell(root: HTMLElement): void {
  let currentRoute: AppRoute = "today";

  function paint(): void {
    root.innerHTML = "";

    const shell = document.createElement("main");
    shell.className = "app-shell app-shell-v2";

    shell.appendChild(renderTopBar());

    const content = document.createElement("section");
    content.className = "app-content app-content-v2";

    const routeView = renderRoute(currentRoute);
    applyRouteVisualPolish(routeView, currentRoute);

    content.appendChild(renderPageHero(currentRoute));
    content.appendChild(routeView);

    shell.appendChild(content);

    shell.appendChild(
      renderBottomNav(currentRoute, (route) => {
        currentRoute = route;
        paint();
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
    );

    root.appendChild(shell);
  }

  paint();
}
