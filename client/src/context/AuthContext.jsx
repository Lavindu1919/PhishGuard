import { createContext, useContext, useEffect, useState } from "react";
import { createAccount, restoreSession, signIn, signOut } from "../services/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessionError, setSessionError] = useState("");

    useEffect(() => {
        let active = true;
        restoreSession()
            .then(({ user, error }) => {
                if (!active) return;
                setUser(user);
                if (error) setSessionError(error);
            })
            .catch(() => { if (active) setUser(null); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);

    const login = async (email, password) => {
        setSessionError("");
        const account = await signIn(email, password);
        if (!account) throw new Error("Sign-in returned no account");
        setUser(account);
    };

    const register = async (name, email, password) => {
        const account = await createAccount(name, email, password);
        if (account) setUser(account);
        return Boolean(account);
    };

    const logout = async () => {
        await signOut();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, sessionError, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
