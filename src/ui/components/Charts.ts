export interface ChartPoint {
  label: string;
  value: number;
}

export interface MacroSlice {
  label: string;
  value: number;
  goal: number;
}

function clampPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function ChartShell(title: string, subtitle: string, child: HTMLElement): HTMLElement {
  const card = document.createElement("article");
  card.className = "card chart-card";

  const header = document.createElement("div");
  header.className = "chart-card__header";

  const box = document.createElement("div");

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = title;

  const p = document.createElement("p");
  p.className = "muted";
  p.textContent = subtitle;

  box.append(eyebrow, p);
  header.appendChild(box);
  card.append(header, child);

  return card;
}

export function MiniBarChart(title: string, subtitle: string, points: ChartPoint[]): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "mini-bars";

  const max = Math.max(...points.map((point) => point.value), 1);

  for (const point of points) {
    const col = document.createElement("div");
    col.className = "mini-bars__col";

    const bar = document.createElement("div");
    bar.className = "mini-bars__bar";
    bar.style.height = `${clampPct((point.value / max) * 100)}%`;
    bar.title = `${point.label}: ${point.value}`;

    const label = document.createElement("span");
    label.textContent = point.label;

    col.append(bar, label);
    wrap.appendChild(col);
  }

  return ChartShell(title, subtitle, wrap);
}

export function GoalRing(title: string, value: number, goal: number, unit: string): HTMLElement {
  const pct = goal > 0 ? clampPct((value / goal) * 100) : 0;

  const ring = document.createElement("div");
  ring.className = "goal-ring";
  ring.style.setProperty("--pct", String(pct));

  const inner = document.createElement("div");
  inner.className = "goal-ring__inner";

  const strong = document.createElement("strong");
  strong.textContent = `${pct}%`;

  const span = document.createElement("span");
  span.textContent = `${value} / ${goal} ${unit}`;

  inner.append(strong, span);
  ring.appendChild(inner);

  return ChartShell(title, "Progreso del objetivo diario", ring);
}

export function MacroProgressChart(title: string, subtitle: string, slices: MacroSlice[]): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "macro-progress";

  for (const slice of slices) {
    const pct = slice.goal > 0 ? clampPct((slice.value / slice.goal) * 100) : 0;

    const row = document.createElement("div");
    row.className = "macro-progress__row";

    const head = document.createElement("div");
    head.className = "macro-progress__head";

    const label = document.createElement("strong");
    label.textContent = slice.label;

    const value = document.createElement("span");
    value.textContent = `${slice.value} / ${slice.goal} g`;

    const track = document.createElement("div");
    track.className = "macro-progress__track";

    const fill = document.createElement("div");
    fill.className = "macro-progress__fill";
    fill.style.width = `${pct}%`;

    track.appendChild(fill);
    head.append(label, value);
    row.append(head, track);
    wrap.appendChild(row);
  }

  return ChartShell(title, subtitle, wrap);
}

export function RecipeMatchChart(recipeCoveragePct: number, pantryUsagePct: number): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "match-chart";

  const a = document.createElement("div");
  a.className = "match-chart__metric";
  a.style.setProperty("--pct", String(clampPct(recipeCoveragePct)));
  a.innerHTML = `<strong>${recipeCoveragePct}%</strong><span>ingredientes cubiertos</span>`;

  const b = document.createElement("div");
  b.className = "match-chart__metric";
  b.style.setProperty("--pct", String(clampPct(pantryUsagePct)));
  b.innerHTML = `<strong>${pantryUsagePct}%</strong><span>despensa usada</span>`;

  wrap.append(a, b);
  return wrap;
}
