
import React from "react";

function Login() {

    const handleGoogleLogin = () => {
        window.location.href =
            "http://localhost:8080/oauth2/authorization/google";
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>Academic ERP</h1>

                <p style={styles.subtitle}>
                    Employee Salary Management Portal
                </p>

                <p style={styles.description}>
                    Sign in with your registered Google account
                    to view your salary details.
                </p>

                <button
                    onClick={handleGoogleLogin}
                    style={styles.button}
                >
                    <img
                        src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                        alt="Google"
                        style={styles.googleIcon}
                    />
                    Continue with Google
                </button>

                <p style={styles.footer}>
                    Only registered employees can access this portal.
                </p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f3f4f6",
        fontFamily: "Arial, sans-serif"
    },

    card: {
        backgroundColor: "white",
        padding: "45px",
        borderRadius: "12px",
        width: "380px",
        textAlign: "center",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
    },

    title: {
        fontSize: "30px",
        color: "#1e3a8a",
        marginBottom: "8px"
    },

    subtitle: {
        color: "#555",
        fontSize: "16px"
    },

    description: {
        color: "#777",
        fontSize: "14px",
        lineHeight: "1.6",
        marginTop: "25px",
        marginBottom: "25px"
    },

    button: {
        width: "100%",
        padding: "13px",
        border: "1px solid #ddd",
        borderRadius: "6px",
        backgroundColor: "white",
        color: "#333",
        cursor: "pointer",
        fontSize: "15px",
        fontWeight: "bold",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "12px"
    },

    googleIcon: {
        width: "20px",
        height: "20px"
    },

    footer: {
        marginTop: "25px",
        color: "#999",
        fontSize: "12px"
    }
};

export default Login;
