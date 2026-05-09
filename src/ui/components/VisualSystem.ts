import type { AppRoute } from "../../app/appState";

export interface HeroConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  chips: string[];
  accent: string;
  metric: string;
}

export const ROUTE_HERO: Record<AppRoute, HeroConfig> = {
  today: {
    eyebrow: "Plan Sergio",
    title: "Tu día bajo control",
    subtitle: "Déficit, macros y adherencia sin sensación de planilla.",
    image: "./illustrations/hero-today.svg",
    chips: ["2150 kcal", "proteína", "cierre"],
    accent: "emerald",
    metric: "Hoy"
  },
  plan: {
    eyebrow: "Planificación",
    title: "Compra exacta",
    subtitle: "Plan semanal/quincenal, cantidades, crudo/cocido y presupuesto.",
    image: "./illustrations/hero-plan.svg",
    chips: ["7/14 días", "CLP", "cantidades"],
    accent: "gold",
    metric: "Plan"
  },
  search: {
    eyebrow: "Búsqueda enriquecida",
    title: "Alimentos reales",
    subtitle: "Búsqueda libre, nutrientes, APIs e imágenes cuando existan.",
    image: "./illustrations/hero-search.svg",
    chips: ["USDA", "OFF", "imágenes"],
    accent: "mint",
    metric: "API"
  },
  log: {
    eyebrow: "Registro",
    title: "Diario real",
    subtitle: "Registro de consumo para conectar comida, adherencia y dashboard.",
    image: "./illustrations/hero-today.svg",
    chips: ["comidas", "fechas", "control"],
    accent: "emerald",
    metric: "Log"
  },
  recipes: {
    eyebrow: "Recetas",
    title: "Match saludable",
    subtitle: "Recetas con imágenes y búsqueda por ingredientes disponibles.",
    image: "./illustrations/hero-recipes.svg",
    chips: ["90%", "ideas", "dieta"],
    accent: "leaf",
    metric: "Recetas"
  },
  progress: {
    eyebrow: "Progreso profundo",
    title: "Peso inteligente",
    subtitle: "Peso, agua, cintura, sueño, entrenamiento y decisión semanal.",
    image: "./illustrations/hero-progress.svg",
    chips: ["7d/14d", "agua", "cintura"],
    accent: "aqua",
    metric: "Trend"
  },
  shopping: {
    eyebrow: "Compras",
    title: "Lista viva",
    subtitle: "Compra desde el plan con cantidad exacta y costo referencial.",
    image: "./illustrations/hero-plan.svg",
    chips: ["lista", "precios", "CLP"],
    accent: "gold",
    metric: "CLP"
  },
  settings: {
    eyebrow: "Ajustes",
    title: "Centro API",
    subtitle: "Drive, USDA, recetas, alimentos y precios conectados desde un panel.",
    image: "./illustrations/hero-settings.svg",
    chips: ["Drive", "USDA", "APIs"],
    accent: "violet",
    metric: "Sync"
  }
};

const ICONS: Record<AppRoute, string> = {
  today: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1v-8.5Z" fill="currentColor"/></svg>`,
  plan: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h2v3h6V2h2v3h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2V2Zm12 8H5v9h14v-9Z" fill="currentColor"/></svg>`,
  search: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 0 1 5.16 10.46l4.44 4.44-1.41 1.41-4.44-4.44A6.5 6.5 0 1 1 10.5 4Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" fill="currentColor"/></svg>`,
  log: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h11a2 2 0 0 1 2 2v16l-4-2-4 2-4-2-4 2V6a3 3 0 0 1 3-3Zm2 5h8V6H8v2Zm0 4h8v-2H8v2Zm0 4h5v-2H8v2Z" fill="currentColor"/></svg>`,
  recipes: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 1 9 9 7 7 0 0 1-7 7H9a6 6 0 0 1-6-6 10 10 0 0 1 9-10Zm0 3a6 6 0 0 0-6 6 3 3 0 0 0 3 3h5a4 4 0 0 0 4-4 6 6 0 0 0-6-5Zm-1 2h2v5h-2V8Z" fill="currentColor"/></svg>`,
  progress: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5h2v12h14v2H4Zm4-4 3.5-4 3 2.5L19 8l1.5 1.3-5.7 7-3-2.5L9.5 16 8 15Z" fill="currentColor"/></svg>`,
  shopping: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V7a5 5 0 0 1 10 0v1h3l-1 13H5L4 8h3Zm2 0h6V7a3 3 0 0 0-6 0v1Z" fill="currentColor"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13.5a7.8 7.8 0 0 0 0-3l2-1.5-2-3.4-2.4 1a8 8 0 0 0-2.6-1.5L14 2h-4l-.4 3.1A8 8 0 0 0 7 6.6l-2.4-1-2 3.4 2 1.5a7.8 7.8 0 0 0 0 3l-2 1.5 2 3.4 2.4-1a8 8 0 0 0 2.6 1.5L10 22h4l.4-3.1a8 8 0 0 0 2.6-1.5l2.4 1 2-3.4-2-1.5ZM12 15.5A3.5 3.5 0 1 1 12 8a3.5 3.5 0 0 1 0 7.5Z" fill="currentColor"/></svg>`
};

export function routeIconSvg(route: AppRoute): string {
  return ICONS[route];
}

export function renderBrandMark(): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "brand-mark-v2";

  const img = document.createElement("img");
  img.src = "./brand/nutritrack-mark.svg";
  img.alt = "NutriTrack";

  const pulse = document.createElement("span");
  pulse.className = "brand-mark-v2__pulse";

  wrap.append(img, pulse);
  return wrap;
}

export function renderPageHero(route: AppRoute): HTMLElement {
  const cfg = ROUTE_HERO[route];

  const hero = document.createElement("section");
  hero.className = `visual-hero-v2 visual-hero-v2--${cfg.accent}`;
  hero.dataset.route = route;

  const bg = document.createElement("div");
  bg.className = "visual-hero-v2__bg";

  const img = document.createElement("img");
  img.src = cfg.image;
  img.alt = "";
  img.loading = "lazy";

  bg.appendChild(img);

  const copy = document.createElement("div");
  copy.className = "visual-hero-v2__copy";

  const top = document.createElement("div");
  top.className = "visual-hero-v2__top";

  const icon = document.createElement("span");
  icon.className = "visual-hero-v2__icon";
  icon.innerHTML = routeIconSvg(route);

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow visual-hero-v2__eyebrow";
  eyebrow.textContent = cfg.eyebrow;

  top.append(icon, eyebrow);

  const title = document.createElement("h1");
  title.className = "visual-hero-v2__title";
  title.textContent = cfg.title;

  const subtitle = document.createElement("p");
  subtitle.className = "visual-hero-v2__subtitle";
  subtitle.textContent = cfg.subtitle;

  const chips = document.createElement("div");
  chips.className = "visual-hero-v2__chips";

  for (const chipText of cfg.chips) {
    const chip = document.createElement("span");
    chip.className = "visual-chip-v2";
    chip.textContent = chipText;
    chips.appendChild(chip);
  }

  copy.append(top, title, subtitle, chips);

  const metric = document.createElement("aside");
  metric.className = "visual-hero-v2__metric";

  const metricText = document.createElement("span");
  metricText.textContent = cfg.metric;

  const metricLine = document.createElement("i");
  metric.append(metricText, metricLine);

  const glow = document.createElement("span");
  glow.className = "visual-hero-v2__glow";

  hero.append(bg, glow, copy, metric);
  return hero;
}

export function applyRouteVisualPolish(container: HTMLElement, route: AppRoute): void {
  container.classList.add("visual-route-v2", `visual-route-v2--${route}`);

  const cards = Array.from(container.querySelectorAll<HTMLElement>(".card"));

  cards.forEach((card, index) => {
    card.classList.add("visual-card-v2");
    card.dataset.visualIndex = String(index + 1);

    if (!card.querySelector(".visual-card-v2__corner")) {
      const corner = document.createElement("span");
      corner.className = "visual-card-v2__corner";
      corner.innerHTML = routeIconSvg(route);
      card.appendChild(corner);
    }

    if (!card.querySelector(".visual-card-v2__line")) {
      const line = document.createElement("span");
      line.className = "visual-card-v2__line";
      card.appendChild(line);
    }
  });
}
