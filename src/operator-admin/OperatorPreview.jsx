
import React from "react";
import { createRoot } from "react-dom/client";
import OperatorDashboard from "./OperatorDashboard";

createRoot(document.getElementById("operator-root")).render(
  <React.StrictMode>
    <OperatorDashboard />
  </React.StrictMode>
);
