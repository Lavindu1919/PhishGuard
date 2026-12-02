import { AuthError, MissingIdentityError, getUser, handleAuthCallback, login, logout, signup } from "@netlify/identity";
import api from "./api";

const useIdentity = import.meta.env.VITE_NETLIFY_IDENTITY === "true";
export const confirmation = useIdentity && new URLSearchParams(window.location.hash.slice(1)).has("confirmation_token")
    ? handleAuthCallback().then(
        (result) => ({ user: asAppUser(result?.user) }),
        () => {
            window.history.replaceState(null, "", window.location.pathname + window.location.search);
            return { user: null, error: "This confirmation link is invalid or expired. Try signing in if you already confirmed your email." };
        }
    )
    : null;

function asAppUser(user) {
    if (!user?.id) return null;
    return { id: user.id, name: user.name || user.email, email: user.email, role: "user" };
}

export async function restoreSession() {
    if (useIdentity) return confirmation ?? { user: asAppUser(await getUser()) };
    const { data } = await api.get("/auth/me");
    return { user: data.user };
}

export async function signIn(email, password) {
    if (useIdentity) return asAppUser(await login(email.trim(), password));
    const { data } = await api.post("/auth/login", { email, password });
    return data.user;
}

export async function createAccount(name, email, password) {
    if (useIdentity) {
        const account = await signup(email.trim(), password, { full_name: name.trim() });
        return account?.confirmedAt ? asAppUser(await getUser() ?? await login(email.trim(), password)) : null;
    }
    const { data } = await api.post("/auth/register", { name, email, password });
    return data.user;
}

export async function signOut() {
    if (useIdentity) return logout();
    await api.post("/auth/logout");
}

export function authErrorMessage(error, action) {
    const message = error.response?.data?.message;
    if (typeof message === "string") return message;
    const status = error.status ?? error.cause?.status ?? error.response?.status;
    if (error instanceof MissingIdentityError || status === 404 || status >= 500) {
        return "The account service is temporarily unavailable. Please try again later.";
    }
    if (error instanceof AuthError) {
        if (/not.?confirmed|not.?verified|confirm your email/i.test(error.message)) {
            return "Check your inbox and confirm your email before signing in.";
        }
        if (status === 429) return "Too many attempts. Please wait and try again.";
        if (action === "login" && [400, 401, 403, 422].includes(status)) return "Invalid email or password.";
        if (action === "register" && status === 403) return "Registration is not available right now.";
        if (action === "register" && [400, 409, 422].includes(status)) {
            return "Could not create an account with these details. If you already registered, sign in or check for a confirmation email.";
        }
    }
    return action === "login"
        ? "Could not sign in. Check your connection and try again."
        : "Could not create your account. Check your connection and try again.";
}
