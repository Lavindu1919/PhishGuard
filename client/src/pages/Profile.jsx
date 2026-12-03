import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Notice from "../components/common/Notice";
import PasswordField from "../components/common/PasswordField";

const emptyPasswords = { currentPassword: "", newPassword: "", confirm: "" };

const errorStatus = (err) => ({
    type: "error",
    text: err.response?.data?.message || "Something went wrong"
});

export default function Profile() {
    const { user, updateProfile } = useAuth();

    const [name, setName] = useState(user.name);
    const [nameStatus, setNameStatus] = useState(null);
    const [savingName, setSavingName] = useState(false);

    const [passwords, setPasswords] = useState(emptyPasswords);
    const [passwordStatus, setPasswordStatus] = useState(null);
    const [savingPassword, setSavingPassword] = useState(false);

    const handlePasswordInput = (e) =>
        setPasswords({ ...passwords, [e.target.name]: e.target.value });

    const saveName = async (e) => {
        e.preventDefault();
        setNameStatus(null);
        setSavingName(true);

        try {
            await updateProfile(name);
            setName(name.trim());
            setNameStatus({ type: "success", text: "Profile updated" });
        } catch (err) {
            setNameStatus(errorStatus(err));
        } finally {
            setSavingName(false);
        }
    };

    const savePassword = async (e) => {
        e.preventDefault();
        setPasswordStatus(null);

        const { currentPassword, newPassword, confirm } = passwords;

        if (newPassword !== confirm) {
            setPasswordStatus({ type: "error", text: "New passwords do not match" });
            return;
        }

        setSavingPassword(true);

        try {
            const res = await api.put("/auth/password", { currentPassword, newPassword });
            setPasswords(emptyPasswords);
            setPasswordStatus({ type: "success", text: res.data.message });
        } catch (err) {
            setPasswordStatus(errorStatus(err));
        } finally {
            setSavingPassword(false);
        }
    };

    return (
        <div className="stack">
            <div className="page-header">
                <div>
                    <span className="eyebrow">Account</span>
                    <h1 className="page-title">Your profile</h1>
                    <p className="page-subtitle">Manage your details and password.</p>
                </div>
            </div>

            <div className="profile-grid">
                <form className="card stack" onSubmit={saveName}>
                    <h2 className="card-title">Details</h2>
                    <Notice status={nameStatus} />

                    <div>
                        <label htmlFor="profile-name">Name</label>
                        <input
                            id="profile-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            minLength={2}
                            maxLength={50}
                            autoComplete="name"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="profile-email">Email</label>
                        <input id="profile-email" type="email" value={user.email} readOnly disabled />
                    </div>

                    <p className="muted small">
                        Role: {user.role === "admin" ? "Admin" : "User"}
                        {user.createdAt &&
                            ` · Member since ${new Date(user.createdAt).toLocaleDateString()}`}
                    </p>

                    <button type="submit" disabled={savingName || name.trim() === user.name}>
                        {savingName ? "Saving..." : "Save changes"}
                    </button>
                </form>

                <form className="card stack" onSubmit={savePassword}>
                    <h2 className="card-title">Change password</h2>
                    <Notice status={passwordStatus} />

                    <PasswordField
                        id="current-password"
                        name="currentPassword"
                        label="Current password"
                        value={passwords.currentPassword}
                        onChange={handlePasswordInput}
                        maxLength={72}
                        autoComplete="current-password"
                    />
                    <PasswordField
                        id="new-password"
                        name="newPassword"
                        label="New password (min 8 characters)"
                        value={passwords.newPassword}
                        onChange={handlePasswordInput}
                        minLength={8}
                        maxLength={72}
                        autoComplete="new-password"
                    />
                    <PasswordField
                        id="confirm-password"
                        name="confirm"
                        label="Confirm new password"
                        value={passwords.confirm}
                        onChange={handlePasswordInput}
                        maxLength={72}
                        autoComplete="new-password"
                    />

                    <button type="submit" disabled={savingPassword}>
                        {savingPassword ? "Updating..." : "Update password"}
                    </button>
                </form>
            </div>
        </div>
    );
}
