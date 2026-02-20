import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const rootElement = document.getElementById("root")!;

// Если HTML уже содержит prerendered контент - hydrate
// Иначе (в dev режиме) - обычный render
createRoot(rootElement).render(<App />);