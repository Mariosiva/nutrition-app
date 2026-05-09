import {
  averageWeight,
  estimateTotalBodyWaterWatson,
  estimateWaterNoiseRange,
  movingAverage,
  todayLocalISO,
  type BodyMeasurement,
  type BodyProfile
} from "../../domain/bodyComposition";
import { interpretWeightProgress } from "../../domain/weightIntelligence";
import {
  deleteBodyMeasurement,
  getBodyMeasurements,
  getBodyProfile,
  saveBodyProfile,
  upsertBodyMeasurement
} from "../../storage/bodyMetricsStore";
import { MacroProgressChart, MiniBarChart } from "../components/Charts";

function numberInput(labelText: string, value: number | string | undefined, step = "0.1", min = "0"): HTMLLabelElement {
  const label = document.createElement("label");
  label.className = "form-field";
  const span = document.createElement("span");
  span.textContent = labelText;
  const input = document.createElement("input");
  input.type = "number";
  input.step = step;
  input.min = min;
  input.value = value === undefined || value === null ? "" : String(value);
  label.append(span, input);
  return label;
}

function textInput(labelText: string, value = "", placeholder = ""): HTMLLabelElement {
  const label = document.createElement("label");
  label.className = "form-field";
  const span = document.createElement("span");
  span.textContent = labelText;
  const input = document.createElement("input");
  input.type = "text";
  input.value = value;
  input.placeholder = placeholder;
  label.append(span, input);
  return label;
}

function dateInput(labelText: string, value = todayLocalISO()): HTMLLabelElement {
  const label = document.createElement("label");
  label.className = "form-field";
  const span = document.createElement("span");
  span.textContent = labelText;
  const input = document.createElement("input");
  input.type = "date";
  input.value = value;
  label.append(span, input);
  return label;
}

function checkboxInput(labelText: string): HTMLLabelElement {
  const label = document.createElement("label");
  label.className = "checkbox-field";
  const input = document.createElement("input");
  input.type = "checkbox";
  const span = document.createElement("span");
  span.textContent = labelText;
  label.append(input, span);
  return label;
}

function getInput(label: HTMLLabelElement): HTMLInputElement {
  return label.querySelector("input") as HTMLInputElement;
}

function getSelect(label: HTMLLabelElement): HTMLSelectElement {
  return label.querySelector("select") as HTMLSelectElement;
}

function getCheckbox(label: HTMLLabelElement): HTMLInputElement {
  return label.querySelector("input") as HTMLInputElement;
}

function selectSex(value: BodyProfile["sex"]): HTMLLabelElement {
  const label = document.createElement("label");
  label.className = "form-field";
  const span = document.createElement("span");
  span.textContent = "Sexo para fórmula de agua corporal";
  const select = document.createElement("select");
  select.innerHTML = `
    <option value="male">Masculino</option>
    <option value="female">Femenino</option>
  `;
  select.value = value;
  label.append(span, select);
  return label;
}

function renderDeepInterpretationPanel(measurements: BodyMeasurement[], profile: BodyProfile): HTMLElement {
  const analysis = interpretWeightProgress(profile, measurements);

  const card = document.createElement("section");
  card.className = "card intelligence-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Motor semanal";

  const title = document.createElement("h2");
  title.textContent = analysis.recommendation.title;

  const message = document.createElement("p");
  message.className = "muted";
  message.textContent = analysis.recommendation.message;

  const action = document.createElement("p");
  action.className = "deep-action";
  action.textContent = analysis.recommendation.action;

  const grid = document.createElement("div");
  grid.className = "insight-grid";

  const items = [
    ["Peso actual", analysis.latestWeightKg !== null ? `${analysis.latestWeightKg} kg` : "—"],
    ["Promedio 7d", analysis.average7Kg !== null ? `${analysis.average7Kg} kg` : "—"],
    ["Promedio 14d", analysis.average14Kg !== null ? `${analysis.average14Kg} kg` : "—"],
    ["Cambio semanal", analysis.actualWeeklyChangeKg !== null ? `${analysis.actualWeeklyChangeKg > 0 ? "+" : ""}${analysis.actualWeeklyChangeKg} kg` : "—"],
    ["Cintura 14d", analysis.waistTrendCm !== null ? `${analysis.waistTrendCm > 0 ? "+" : ""}${analysis.waistTrendCm} cm` : "—"],
    ["Pérdida esperada", analysis.expectedWeeklyLossKg !== null ? `-${analysis.expectedWeeklyLossKg} kg/sem` : "sin déficit"]
  ];

  for (const [label, value] of items) {
    const box = document.createElement("div");
    box.className = "insight-box";
    const small = document.createElement("span");
    small.textContent = label;
    const strong = document.createElement("strong");
    strong.textContent = value;
    box.append(small, strong);
    grid.appendChild(box);
  }

  const signalGrid = document.createElement("div");
  signalGrid.className = "signal-grid";

  const reliability = document.createElement("article");
  reliability.className = "signal-card";
  reliability.innerHTML = `
    <span>Confiabilidad</span>
    <strong>${analysis.reliability.score}/100</strong>
    <p>${analysis.reliability.level}</p>
  `;

  const water = document.createElement("article");
  water.className = "signal-card";
  water.innerHTML = `
    <span>Ruido por agua</span>
    <strong>${analysis.waterSignal.score}/100</strong>
    <p>${analysis.waterSignal.level}</p>
  `;

  signalGrid.append(reliability, water);

  const target = document.createElement("p");
  target.className = "target-prediction";
  target.textContent = analysis.targetPrediction.message;

  card.append(eyebrow, title, message, action, grid, signalGrid, target);
  return card;
}

function renderProfileForm(onSaved: () => void): HTMLElement {
  const profile = getBodyProfile();

  const form = document.createElement("form");
  form.className = "card settings-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Perfil corporal";

  const title = document.createElement("h2");
  title.textContent = "Datos para estimaciones";

  const sex = selectSex(profile.sex);
  const age = numberInput("Edad", profile.ageYears, "1", "1");
  const height = numberInput("Altura cm", profile.heightCm, "0.1", "1");
  const deficit = numberInput("Déficit diario estimado kcal opcional", profile.dailyDeficitKcal ?? 0, "50", "0");
  const target = numberInput("Peso objetivo kg opcional", profile.targetWeightKg, "0.1", "1");

  const button = document.createElement("button");
  button.className = "btn btn-primary";
  button.type = "submit";
  button.textContent = "Guardar perfil";

  form.append(eyebrow, title, sex, age, height, deficit, target, button);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    saveBodyProfile({
      sex: getSelect(sex).value === "female" ? "female" : "male",
      ageYears: Number(getInput(age).value),
      heightCm: Number(getInput(height).value),
      dailyDeficitKcal: getInput(deficit).value ? Number(getInput(deficit).value) : 0,
      targetWeightKg: getInput(target).value ? Number(getInput(target).value) : undefined
    });

    onSaved();
  });

  return form;
}

function renderMeasurementForm(onSaved: () => void): HTMLElement {
  const form = document.createElement("form");
  form.className = "card measurement-form";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Registro diario";

  const title = document.createElement("h2");
  title.textContent = "Peso, cintura y condiciones";

  const date = dateInput("Fecha", todayLocalISO());
  const weight = numberInput("Peso kg", "", "0.1", "1");
  const waist = numberInput("Cintura cm opcional", "", "0.1", "1");
  const sleep = numberInput("Sueño horas opcional", "", "0.1", "0");
  const hunger = numberInput("Hambre 1-5 opcional", "", "1", "1");
  const energy = numberInput("Energía 1-5 opcional", "", "1", "1");
  const trainingMinutes = numberInput("Entrenamiento minutos opcional", "", "1", "0");
  const trainingType = textInput("Tipo entrenamiento opcional", "", "pesas, cardio, trabajo físico");

  const weighedFasted = checkboxInput("Me pesé en ayunas");
  const weighedAfterBathroom = checkboxInput("Después de ir al baño");
  const weighedSameTime = checkboxInput("Hora comparable");
  const highSodiumDay = checkboxInput("Sodio alto ayer");
  const highCarbDay = checkboxInput("Más carbohidratos ayer");
  const soreMuscles = checkboxInput("Dolor muscular");
  const lateMeal = checkboxInput("Comí tarde");
  const digestionHeavy = checkboxInput("Digestión pesada");

  const flagsBox = document.createElement("div");
  flagsBox.className = "checkbox-grid";
  flagsBox.append(
    weighedFasted,
    weighedAfterBathroom,
    weighedSameTime,
    highSodiumDay,
    highCarbDay,
    soreMuscles,
    lateMeal,
    digestionHeavy
  );

  const button = document.createElement("button");
  button.className = "btn btn-primary";
  button.type = "submit";
  button.textContent = "Guardar registro";

  form.append(
    eyebrow,
    title,
    date,
    weight,
    waist,
    sleep,
    hunger,
    energy,
    trainingMinutes,
    trainingType,
    flagsBox,
    button
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const weightValue = Number(getInput(weight).value);

    if (!Number.isFinite(weightValue) || weightValue <= 0) {
      window.alert("Debes ingresar un peso válido.");
      return;
    }

    upsertBodyMeasurement({
      date: getInput(date).value || todayLocalISO(),
      weightKg: weightValue,
      waistCm: getInput(waist).value ? Number(getInput(waist).value) : undefined,
      sleepHours: getInput(sleep).value ? Number(getInput(sleep).value) : undefined,
      hunger1to5: getInput(hunger).value ? Number(getInput(hunger).value) : undefined,
      energy1to5: getInput(energy).value ? Number(getInput(energy).value) : undefined,
      trainingMinutes: getInput(trainingMinutes).value ? Number(getInput(trainingMinutes).value) : undefined,
      trainingType: getInput(trainingType).value || undefined,
      weighedFasted: getCheckbox(weighedFasted).checked,
      weighedAfterBathroom: getCheckbox(weighedAfterBathroom).checked,
      weighedSameTime: getCheckbox(weighedSameTime).checked,
      highSodiumDay: getCheckbox(highSodiumDay).checked,
      highCarbDay: getCheckbox(highCarbDay).checked,
      soreMuscles: getCheckbox(soreMuscles).checked,
      lateMeal: getCheckbox(lateMeal).checked,
      digestionHeavy: getCheckbox(digestionHeavy).checked
    });

    onSaved();
  });

  return form;
}

function renderWaterCompositionPanel(measurements: BodyMeasurement[], profile: BodyProfile): HTMLElement {
  const latest = measurements[measurements.length - 1];
  const card = document.createElement("section");
  card.className = "card water-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Agua corporal";

  const title = document.createElement("h2");
  title.textContent = "Estimación Watson";

  if (!latest) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "Registra un peso para estimar agua corporal total.";
    card.append(eyebrow, title, p);
    return card;
  }

  const estimate = estimateTotalBodyWaterWatson(profile, latest.weightKg);
  const noise = estimateWaterNoiseRange(latest.weightKg);

  card.append(eyebrow, title);

  card.appendChild(
    MacroProgressChart("Composición aproximada", "No clínica, solo seguimiento", [
      { label: "Agua L", value: estimate.tbwLiters, goal: latest.weightKg },
      { label: "Masa libre", value: estimate.fatFreeMassKgApprox, goal: latest.weightKg },
      { label: "Masa grasa", value: estimate.fatMassKgApprox, goal: latest.weightKg }
    ])
  );

  const note = document.createElement("p");
  note.className = "muted";
  note.textContent = `${estimate.interpretation} Ruido diario probable: ${noise.lowKg}-${noise.highKg} kg.`;

  card.appendChild(note);
  return card;
}

function renderPerformanceCharts(measurements: BodyMeasurement[]): HTMLElement {
  const last = [...measurements].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);

  const view = document.createElement("div");
  view.className = "performance-grid";

  view.appendChild(
    MiniBarChart("Entrenamiento", "Minutos registrados por día", last.map((item) => ({
      label: item.date.slice(5),
      value: item.trainingMinutes ?? 0
    })))
  );

  view.appendChild(
    MiniBarChart("Sueño", "Horas de sueño", last.map((item) => ({
      label: item.date.slice(5),
      value: item.sleepHours ?? 0
    })))
  );

  return view;
}

function renderHistory(measurements: BodyMeasurement[], onChange: () => void): HTMLElement {
  const card = document.createElement("section");
  card.className = "card history-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Historial";

  const title = document.createElement("h2");
  title.textContent = "Registros recientes";

  card.append(eyebrow, title);

  if (measurements.length === 0) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "Aún no hay registros.";
    card.appendChild(p);
    return card;
  }

  const list = document.createElement("div");
  list.className = "measurement-list";

  for (const item of [...measurements].reverse().slice(0, 12)) {
    const row = document.createElement("article");
    row.className = "measurement-row";

    const info = document.createElement("div");
    const strong = document.createElement("strong");
    strong.textContent = `${item.date} · ${item.weightKg} kg`;

    const meta = document.createElement("p");
    meta.className = "muted";
    meta.textContent = [
      item.waistCm ? `cintura ${item.waistCm} cm` : "",
      item.sleepHours ? `sueño ${item.sleepHours}h` : "",
      item.trainingMinutes ? `entreno ${item.trainingMinutes}min` : "",
      item.energy1to5 ? `energía ${item.energy1to5}/5` : "",
      item.hunger1to5 ? `hambre ${item.hunger1to5}/5` : ""
    ].filter(Boolean).join(" · ") || "sin métricas extra";

    info.append(strong, meta);

    const button = document.createElement("button");
    button.className = "btn btn-ghost";
    button.textContent = "Borrar";
    button.addEventListener("click", () => {
      deleteBodyMeasurement(item.id);
      onChange();
    });

    row.append(info, button);
    list.appendChild(row);
  }

  card.appendChild(list);
  return card;
}

export function renderProgressView(): HTMLElement {
  let profile = getBodyProfile();
  let measurements = getBodyMeasurements();

  const view = document.createElement("div");
  view.className = "view progress-view";

  function repaint(): void {
    profile = getBodyProfile();
    measurements = getBodyMeasurements();

    view.innerHTML = "";

    const header = document.createElement("section");
    header.className = "card";

    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "Progreso profundo";

    const title = document.createElement("h2");
    title.textContent = "Peso, agua, cintura y decisión semanal";

    const description = document.createElement("p");
    description.className = "muted";
    description.textContent = "Separa tendencia real de ruido diario por agua, sodio, carbohidratos, digestión, sueño y entrenamiento.";

    header.append(eyebrow, title, description);

    view.appendChild(header);
    view.appendChild(renderDeepInterpretationPanel(measurements, profile));
    view.appendChild(renderProfileForm(repaint));
    view.appendChild(renderMeasurementForm(repaint));
    view.appendChild(renderWaterCompositionPanel(measurements, profile));
    view.appendChild(renderPerformanceCharts(measurements));
    view.appendChild(renderHistory(measurements, repaint));
  }

  repaint();
  return view;
}
