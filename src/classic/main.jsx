import { hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "./classic.css";

// the HTML is prerendered at build time (scripts/prerender.js); in dev the root is empty, so it renders from scratch
hydrateRoot(document.getElementById("root"), <App />);
