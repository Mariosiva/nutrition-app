import { StatCard } from "../components/StatCard";
import { MacroRing } from "../components/MacroRing";
import { MealSection } from "../components/MealSection";
import { ProgressBar } from "../components/ProgressBar";

export function renderTodayView(): HTMLElement {
  const view = document.createElement("div");
  view.className = "view view-today";

  const hero = document.createElement("section");
  hero.className = "hero-card card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Déficit controlado";

  const h2 = document.createElement("h2");
  h2.textContent = "0 / 2150 kcal";

  const p = document.createElement("p");
  p.className = "muted";
  p.textContent = "Arquitectura creada. Siguiente paso: conectar motor, registro, USDA y recetas.";

  hero.append(eyebrow, h2, ProgressBar(0, 2150), p);

  const grid = document.createElement("section");
  grid.className = "stats-grid";
  grid.appendChild(StatCard("Proteína", "0 / 180 g", "mínimo diario"));
  grid.appendChild(StatCard("Carbos", "0 / 210 g", "objetivo flexible"));
  grid.appendChild(StatCard("Grasas", "0 / 62 g", "control diario"));
  grid.appendChild(MacroRing("kcal", 0, 2150));

  view.appendChild(hero);
  view.appendChild(grid);
  view.appendChild(MealSection("Desayuno"));
  view.appendChild(MealSection("Almuerzo"));
  view.appendChild(MealSection("Cena"));
  view.appendChild(MealSection("Snack"));

  return view;
}
