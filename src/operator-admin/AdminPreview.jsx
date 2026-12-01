import React from "react";
import { createRoot } from "react-dom/client";
import AdminDashboard from "./AdminDashboard";

createRoot(document.getElementById("admin-root")).render(
  <React.StrictMode>
    <AdminDashboard />
  </React.StrictMode>
);