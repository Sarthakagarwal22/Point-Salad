import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import PointSaladGame from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PointSaladGame />
  </StrictMode>
);
