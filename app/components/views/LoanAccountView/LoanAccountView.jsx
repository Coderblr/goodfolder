"use client";
import { useState } from "react";
import { styles } from "../../../styles/AppStyles";
import "./LoanAccountView.css";

export default function LoanAccountView() {
    const [cif, setCif] = useState("");
    const [region, setRegion] = useState("");
    const [loan_type, setLoan_Type] = useState("");
    const [response, setResponse] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Toggle states
    const [isToggled, setIsToggled] = useState(false);
    const [toggleLoading, setToggleLoading] = useState(false);
    const [toggleResponse, setToggleResponse] = useState("");
    const [toggleError, setToggleError] = useState("");

    /* ================= TOGGLE HANDLER ================= */

    const handleToggle = async () => {
        if (!region) {
            setToggleError("Please select region first");
            return;
        }

        setToggleLoading(true);
        setToggleError("");
        setToggleResponse("");

        const userToken = localStorage.getItem("userToken");

        try {
            const res = await fetch("http://localhost:5050/toggle/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${userToken}`,
                },
                body: JSON.stringify({
                    region,
                    action: isToggled ? "DEACTIVATE" : "ACTIVATE",
                }),
            });

            const data = await res.json();

            if (data.status === "SUCCESS") {
                setIsToggled(!isToggled);
                setToggleResponse(
                    isToggled ? "Service Deactivated" : "Service Activated"
                );
            } else {
                setToggleError("Toggle action failed");
            }
        } catch (err) {
            setToggleError(err.message);
        } finally {
            setToggleLoading(false);
        }
    };

    /* ================= SUBMIT ================= */

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isToggled) {
            setError("Please activate service first");
            return;
        }

        setLoading(true);
        setError("");
        setResponse("");

        const userToken = localStorage.getItem("userToken");

        try {
            const res = await fetch(
                "http://localhost:5050/loan_account_creation/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${userToken}`,
                    },
                    body: JSON.stringify({
                        region,
                        loan_type,
                        cif,
                    }),
                }
            );

            const data = await res.json();
            setResponse(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div style={styles.pageHeader}>
                <h1 style={styles.pageTitle}>Create Loan Account</h1>
            </div>

            <div style={styles.formCard}>
                <form onSubmit={handleSubmit}>
                    {/* REGION + ACTIVATE BUTTON */}
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "16px",
                        marginBottom: "20px",
                    }}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Region</label>
                            <select
                                value={region}
                                onChange={(e) => {
                                    setRegion(e.target.value);
                                    setIsToggled(false);
                                    setToggleResponse("");
                                    setToggleError("");
                                }}
                                style={styles.select}
                                required
                            >
                                <option value="">Select Region</option>
                                <option value="o">O - UAT</option>
                                <option value="x">X - UAT</option>
                                <option value="y">Y - UAT</option>
                                <option value="z">Z - UAT</option>
                                <option value="k">K - Pre-Prod</option>
                                <option value="j">J - Pre-Prod</option>
                                <option value="r1">R1 - Pre-Prod</option>
                                <option value="y2">Y2 - Pre-Prod</option>
                                <option value="l">L - Pre-Prod</option>
                                <option value="c">C - Pre-Prod</option>
                            </select>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}> Toggle ON/OFF</label>
                            <button
                                type="button"
                                onClick={handleToggle}
                                disabled={!region || toggleLoading}
                                style={{
                                    ...styles.primaryButton,
                                    backgroundColor: isToggled ? "#dc3545" : "#28a745",
                                    cursor: !region ? "not-allowed" : "pointer",
                                    width: "100%",
                                }}
                            >
                                {toggleLoading
                                    ? "Processing..."
                                    : isToggled
                                        ? "Deactivate"
                                        : "Activate"}
                            </button>
                        </div>
                    </div>

                    {toggleResponse && (
                        <div style={{ color: "#155724", marginBottom: "12px" }}>
                            {toggleResponse}
                        </div>
                    )}

                    {toggleError && (
                        <div style={{ color: "#721c24", marginBottom: "12px" }}>
                            {toggleError}
                        </div>
                    )}

                    {/* CIF + LOAN TYPE */}
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "16px",
                        opacity: isToggled ? 1 : 0.5,
                        pointerEvents: isToggled ? "auto" : "none",
                        marginBottom: "20px",
                    }}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>CIF</label>
                            <input
                                type="text"
                                value={cif}
                                onChange={(e) => setCif(e.target.value)}
                                style={styles.input}
                                required
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Loan Type</label>
                            <select
                                value={loan_type}
                                onChange={(e) => setLoan_Type(e.target.value)}
                                style={styles.select}
                                required
                            >
                                <option value="">Select Loan Type</option>
                                <option value="home">Home Loan</option>
                                <option value="education">Education Loan</option>
                                <option value="vehicle">Vehicle Loan</option>
                                <option value="agri">Agriculture Loan</option>
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        style={{
                            ...styles.primaryButton,
                            opacity: isToggled ? 1 : 0.5,
                            cursor: isToggled ? "pointer" : "not-allowed",
                        }}
                        disabled={!isToggled || loading}
                    >
                        {loading ? "Submitting..." : "Submit"}
                    </button>
                </form>
            </div>

            {/* RESPONSE */}
            {response && (
                <div style={styles.resultsCard}>
                    <h3 style={styles.resultsTitle}>API Response</h3>
                    <pre style={{
                        backgroundColor: "#f5f5f5",
                        padding: "15px",
                        borderRadius: "5px",
                        overflowX: "auto"
                    }}>
                        {JSON.stringify(response, null, 2)}
                    </pre>
                </div>
            )}

            {error && (
                <div style={{ ...styles.errorMsg, marginTop: "20px" }}>
                    {error}
                </div>
            )}
        </div>
    );
}
