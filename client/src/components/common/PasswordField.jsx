import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

export default function PasswordField({ id, label, ...inputProps }) {
    const [visible, setVisible] = useState(false);

    return (
        <div>
            <label htmlFor={id}>{label}</label>
            <div className="input-icon-wrap has-trailing">
                <Lock size={16} className="input-leading" />
                <input id={id} type={visible ? "text" : "password"} required {...inputProps} />
                <button
                    type="button"
                    className="input-trailing-btn"
                    onClick={() => setVisible((v) => !v)}
                    aria-label={visible ? "Hide password" : "Show password"}
                >
                    {visible ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
            </div>
        </div>
    );
}
