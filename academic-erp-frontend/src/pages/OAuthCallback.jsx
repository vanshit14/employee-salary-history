
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function OAuthCallback() {
    const navigate = useNavigate();
    const [message, setMessage] = useState("Verifying your login...");

    useEffect(() => {
        const verifyLogin = async () => {
            try {
                const response = await api.get("/api/auth/me");

                // Save employee details for the dashboard
                sessionStorage.setItem(
                    "employee",
                    JSON.stringify(response.data)
                );

                navigate("/dashboard", { replace: true });

            } catch (error) {
                console.error("Authentication failed:", error);

                setMessage(
                    "Unable to verify your login. Please sign in again."
                );

                setTimeout(() => navigate("/", { replace: true }), 2500);
            }
        };

        verifyLogin();
    }, [navigate]);

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontFamily: "Arial"
        }}>
            <h2>{message}</h2>
        </div>
    );
}

export default OAuthCallback;
