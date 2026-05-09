export type AppRoute =
  | "today"
  | "plan"
  | "search"
  | "log"
  | "recipes"
  | "progress"
  | "shopping"
  | "settings";

export interface AppState {
  route: AppRoute;
  selectedDate: string;
}

export const appState: AppState = {
  route: "today",
  selectedDate: new Date().toLocaleDateString("en-CA")
};
