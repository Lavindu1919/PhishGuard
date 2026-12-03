import axios from "axios";

// Local development always uses the Vite proxy; VITE_API_URL is for live builds
const rawUrl = import.meta.env.DEV
    ? ""
    : (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");

const baseURL = rawUrl
    ? rawUrl.endsWith("/api")
        ? rawUrl
        : `${rawUrl}/api`
    : "/api";

const api = axios.create({
    baseURL,
    withCredentials: true
});

export default api;