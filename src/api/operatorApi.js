import { apiRequest } from "./api";

export const getOperatorDashboard = (token) =>
  apiRequest("/api/operator/dashboard", { token });

export const getOperatorStations = (token) =>
  apiRequest("/api/operator/stations", { token });

export const getOperatorQueue = (token) =>
  apiRequest("/api/operator/queue", { token });