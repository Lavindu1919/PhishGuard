import axios from "axios";

const rawUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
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
