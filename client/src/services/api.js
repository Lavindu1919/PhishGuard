import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_NETLIFY_IDENTITY === "true" ? "/api" : import.meta.env.VITE_API_URL || "/api",
    withCredentials: true
});

export default api;
