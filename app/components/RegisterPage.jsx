"use client";
import { useState } from "react";
import { styles } from "../styles/AppStyles";

export default function RegisterPage({ onNavigate }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [departmentCode, setDepartmentCode] = useState(0);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleRegister = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setMessage("Passwords do not match");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            const response = await fetch("http://localhost:5050/user", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username, password, firstName, lastName,
                    departmentCode: Number(departmentCode),
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage("Registration successful! Redirecting to login...");
                setTimeout(() => {
                    onNavigate("login");
                    setMessage("");
                }, 2000);
            } else {
                setMessage(`Error: ${data.detail}`);
            }
        } catch (error) {
            setMessage("An unexpected error occurred. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.authContainer}>
            <div style={styles.authSplit}>
                <div style={styles.authLeft}>
                    <div style={styles.authBrand}>
                        <div style={styles.logoCircle}>SBI</div>
                        <span style={styles.brandText}>State Bank of India</span>
                    </div>
                    <h1 style={styles.authLeftTitle}>Join Our Platform</h1>
                    <p style={styles.authLeftSubtitle}>
                        Create an account to start generating test data
                    </p>
                    <div style={styles.authFeatureList}>
                        <div style={styles.authFeature}>✓ Quick Setup Process</div>
                        <div style={styles.authFeature}>✓ Secure Authentication</div>
                        <div style={styles.authFeature}>✓ Full Platform Access</div>
                    </div>
                </div>

                <div style={styles.authRight}>
                    <div style={styles.authForm}>
                        <button onClick={() => onNavigate("welcome")} style={styles.backLink}>
                            ← Back to Home
                        </button>
                        <h2 style={styles.authTitle}>Create Account</h2>
                        <p style={styles.authSubtitle}>Fill in your details to get started</p>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Username</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                style={styles.input}
                                placeholder="Choose a username"
                                required
                            />
                        </div>

                        <div style={{ display: "flex", gap: "10px" }}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>First Name</label>
                                <input
                                    type="text"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    style={styles.input}
                                    placeholder="First name"
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Last Name</label>
                                <input
                                    type="text"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    style={styles.input}
                                    placeholder="Last name"
                                    required
                                />
                            </div>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Department Code</label>
                            <select
                                value={departmentCode}
                                onChange={(e) => setDepartmentCode(e.target.value)}
                                style={styles.input}
                                required
                            >
                                <option value="">Select Department</option>
                                <option value="171">IT-Trade Finance & SCF (171)</option>
                                {/* Truncated for brevity, but can add all if needed. Just a few for demo. */}
                                <option value="450">IT-Corporate & SME Loans (450)</option>
                                <option value="382">IT-Retail Loans (382)</option>
                                <option value="166">IT-Development-Core Banking (166)</option>
                            </select>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                style={styles.input}
                                placeholder="Create a password"
                                required
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Confirm Password</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                style={styles.input}
                                placeholder="Confirm your password"
                                required
                            />
                        </div>

                        {message && (
                            <div style={{
                                ...styles.errorMsg,
                                backgroundColor: message.startsWith("Error") ? "#ffebee" : "#e8f5e9",
                                color: message.startsWith("Error") ? "#c62828" : "#2e7d32",
                                padding: "10px",
                                borderRadius: "4px"
                            }}>
                                {message}
                            </div>
                        )}

                        <button onClick={handleRegister} style={styles.submitBtn} disabled={loading}>
                            {loading ? "Creating Account..." : "Create Account"}
                        </button>

                        <div style={styles.divider}>
                            <span style={styles.dividerText}>Already have an account?</span>
                        </div>

                        <button
                            onClick={() => onNavigate("login")}
                            style={styles.switchBtn}
                        >
                            Sign In Instead
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
