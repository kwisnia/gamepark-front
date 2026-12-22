import axios from "axios";

const rawApiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "")
  .trim()
  .replace(/^https?:\/\//i, "")
  .replace(/\/+$/, "");

export const API_URL =
  rawApiUrl ||
  (process.env.NODE_ENV === "development"
    ? "localhost:8080"
    : "gamepark-api.duckdns.org");

export const BASE_URL =
  process.env.NODE_ENV === "production"
    ? `https://${API_URL}`
    : `http://${API_URL}`;

export const axiosClient = axios.create({
  baseURL: BASE_URL,
});

axiosClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("gaming-token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else if (config.headers) {
      delete config.headers.Authorization;
    }
  }
  return config;
});
