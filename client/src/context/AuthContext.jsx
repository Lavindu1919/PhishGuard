import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // On first load, ask the server who we are (the cookie decides)
    useEffect(() => {
        api.get("/auth/me")
            .then((res) => setUser(res.data.user))
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    const login = async (email, password) => {
        const res = await api.post("/auth/login", { email, password });
        setUser(res.data.user);
    };

    const register = async (name, email, password) => {
        const res = await api.post("/auth/register", { name, email, password });
        setUser(res.data.user);
    };

    const logout = async () => {
        await api.post("/auth/logout");
        setUser(null);
    };

    const updateProfile = async (name) => {
        const res = await api.patch("/auth/profile", { name });
        setUser(res.data.user);
    };

    // Used after a password reset, which ends every existing session
    const clearSession = () => setUser(null);

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout, updateProfile, clearSession }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);