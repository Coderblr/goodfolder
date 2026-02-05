import { useState } from "react";
import { styles } from "../../../styles/AppStyles";
import "./TellerSignonView.css";

const BOG_ORDER = ["A", "B", "C"];

export default function TellerResetView() {
    const [region, setRegion] = useState("O");
    const [selectedBog, setSelectedBog] = useState("A");
    const [activeBog, setActiveBog] = useState(null);
    const [tellerNo, setTellerNo] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const getRetryOrder = (start) => {
        const i = BOG_ORDER.indexOf(start);
        return [...BOG_ORDER.slice(i), ...BOG_ORDER.slice(0, i)];
    };

    const attemptReset = async (bog) => {
        setActiveBog(bog);

        const res = await fetch("http://localhost:5050/sigon", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                server: region,
                bog,
                teller_no: tellerNo,
            }),
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.detail || "Failed");
        }

        const data = await res.json();
        console.log("API Response Data:", data);
        if (!data.extracted) throw new Error("No extracted");

        return data;
    };

    const handleSubmit = async () => {
        if (!tellerNo) {
            setError("Please enter Teller Number");
            return;
        }

        setLoading(true);
        setError("");
        setResult(null);

        const order = getRetryOrder(selectedBog);

        for (const bog of order) {
            try {
                const data = await attemptReset(bog);
                setResult({
                    status: "OK",
                    bog: data.bog,
                    extracted: data.extracted,
                });
                setLoading(false);
                return;
            } catch {
                continue;
            }
        }

        setResult({ status: "FAILED", bog: "-", extracted: "-" });
        setLoading(false);
    };

    return (
        <div>
            {/* Page Header */}
            <div style={styles.pageHeader}>
                <div>
                    <h1 style={styles.pageTitle}>Teller Sign On</h1>
                    <p style={styles.pageSubtitle}>
                        Auto retry across BOG A / B / C
                    </p>
                </div>
            </div>

            {/* FORM CARD – ONLY INPUTS */}
            <div style={styles.formCard}>
                <div style={styles.formGrid}>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Region</label>
                        <select
                            value={region}
                            onChange={(e) => setRegion(e.target.value)}
                            style={styles.select}
                        >
                            <option value="X">X - UAT</option>
                            <option value="O">O - UAT</option>
                            <option value="Y">Y - UAT</option>
                            <option value="Z">Z - UAT</option>
                            <option value="K">K - Pre-Prod</option>
                            <option value="J">J - Pre-Prod</option>
                            <option value="Y2">Y2 - Pre-Prod</option>
                            <option value="L">L - Pre-Prod</option>
                        </select>
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Teller Number</label>
                        <input
                            style={styles.input}
                            value={tellerNo}
                            onChange={(e) => setTellerNo(e.target.value)}
                            placeholder="Enter Teller Number"
                        />
                    </div>
                </div>
            </div>

            {/* BOG BUTTONS – OUTSIDE FORM CARD */}
            <div
                style={{
                    display: "flex",
                    gap: "16px",
                    marginTop: "20px",
                }}
            >
                {BOG_ORDER.map((bog) => {
                    const selected = selectedBog === bog;
                    const active = activeBog === bog;

                    return (
                        <button
                            key={bog}
                            type="button"
                            disabled={loading}
                            onClick={() => setSelectedBog(bog)}
                            style={{
                                padding: "10px 20px",
                                borderRadius: "6px",
                                fontWeight: 600,
                                cursor: "pointer",
                                border: selected
                                    ? "2px solid #1976d2"
                                    : "1px solid #ccc",
                                backgroundColor: selected ? "#1976d2" : "#f5f5f5",
                                color: selected ? "#fff" : "#333",
                                boxShadow: active
                                    ? "0 0 0 3px rgba(46,125,50,0.35)"
                                    : "none",
                            }}
                        >
                            BOG {bog}
                        </button>
                    );
                })}
            </div>

            {/* RESET BUTTON – OUTSIDE FORM CARD */}
            <div style={{ marginTop: "24px" }}>
                <button
                    onClick={handleSubmit}
                    style={styles.primaryButton}
                    disabled={loading}
                >
                    {loading ? "Processing..." : "Sign On Teller"}
                </button>
            </div>

            {error && (
                <div style={{ ...styles.errorMsg, marginTop: "16px" }}>
                    {error}
                </div>
            )}

            {/* OUTPUT */}
            {result && (
                <div style={styles.resultsCard}>
                    <h3 style={styles.resultsTitle}>
                        {result.status === "OK"
                            ? "Teller SignOn Successful"
                            : "Teller SignOn Failed"}
                    </h3>

                    <div style={styles.resultItem}>
                        <div style={styles.resultContent}>
                            {/* <p><strong>Status:</strong> {result.status}</p> */}
                            {/* <p><strong>BOG Used:</strong> {result.bog}</p> */}
                            <p><strong>Status:</strong> {result.extracted}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
