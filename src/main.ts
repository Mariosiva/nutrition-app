import "./styles/tokens.css";
import "./styles/reset.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/components.css";
import "./styles/themes.css";
import "./styles/animations.css";
import "./styles/utilities.css";

import { renderAppShell } from "./ui/components/AppShell";
import { registerServiceWorker } from "./pwa/serviceWorkerRegistration";

const root = document.querySelector<HTMLDivElement>("#app");

if (!root) {
  throw new Error("No existe el nodo #app en index.html");
}

renderAppShell(root);
registerServiceWorker();
