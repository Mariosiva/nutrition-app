import { EmptyState } from "../components/EmptyState";

export function renderLogView(): HTMLElement {
  return EmptyState("Registro diario", "Aquí irán las comidas registradas por fecha.");
}
