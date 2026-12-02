import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { confirmation } from "./services/auth";
import "./index.css";

const render = () => createRoot(document.getElementById("root")).render(
    <StrictMode>
        <HashRouter>
            <AuthProvider>
                <App />
            </AuthProvider>
        </HashRouter>
    </StrictMode>
);

if (confirmation) confirmation.then(render);
else render();
