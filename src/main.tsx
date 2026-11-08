import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";
import "./i18n";
import { ThemeProvider } from "./components/ThemeProvider";
import { installOwnerDemo } from "./lib/demo/owner/install";

// TEMPORARY: demo owner account runs on an in-browser server (src/lib/demo).
installOwnerDemo();

createRoot(document.getElementById("root")!).render(
  <ThemeProvider>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </ThemeProvider>
);
