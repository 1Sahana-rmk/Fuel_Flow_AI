import { apiRequest } from "./api";

export const getOperatorDashboard = (token) =>
  apiRequest("/api/operator/dashboard", { token });

export const getOperatorStations = (token) =>
  apiRequest("/api/operator/stations", { token });

export const getOperatorQueue = (token) =>
  apiRequest("/api/operator/queue", { token });
export const updateOperatorQueue = (stationId, vehicleCount, token) =>
  apiRequest(`/api/operator/queue/${stationId}`, {
    method: "PATCH",
    token,
    body: { vehicle_count: vehicleCount },
  });