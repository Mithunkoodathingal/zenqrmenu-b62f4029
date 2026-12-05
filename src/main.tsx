import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";
import "./i18n";
import { ThemeProvider } from "./components/ThemeProvider";
import { installOwnerDemo } from "./lib/demo/owner/install";
import { loadRuntimeConfig } from "./lib/runtimeConfig";

// Demo switches come from Django Admin and must be known before any demo interception installs.
loadRuntimeConfig().then((cfg) => {
  // TEMPORARY: demo owner account runs on an in-browser server (src/lib/demo).
  if (cfg.demo_mode_enabled) installOwnerDemo();
  createRoot(document.getElementById("root")!).render(
  <ThemeProvider>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </ThemeProvider>
);
});
