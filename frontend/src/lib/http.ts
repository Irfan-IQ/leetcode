import axios, { AxiosError } from "axios";

const rawBase = (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/+$/, "");

export const apiBaseUrl = rawBase;

export const http = axios.create({
  baseURL: rawBase,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000,
});

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ error?: string }>) => {
    const message =
      error.response?.data?.error ||
      error.message ||
      `Request failed (${error.response?.status ?? "network"})`;
    return Promise.reject(new Error(message));
  }
);
