import { apiRequest } from "./api";

export const getAdminDashboard = (token) =>
  apiRequest("/api/admin/dashboard", { token });

export const getAdminUsers = (token) =>
  apiRequest("/api/admin/users", { token });

export const getAdminStations = (token) =>
  apiRequest("/api/admin/stations", { token });

export const getAdminQueue = (token) =>
  apiRequest("/api/admin/queue", { token });

export const getAdminBookings = (token) =>
  apiRequest("/api/admin/bookings", { token });