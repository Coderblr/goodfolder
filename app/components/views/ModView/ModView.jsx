
import { useState } from "react";
import { styles } from "../../../styles/AppStyles";
import "./ModView.css";

export default function ModView() {
    const [cif, setCif] = useState("");
    const [region, setRegion] = useState("");
    const [response, setResponse] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showOutput, setShowOutput] = useState(false);

    const handleSubmit = async () => {
        if (!region || !cif) {
            console.error("Invalid Reason: Region or CIF is missing.");
            setError("Please select a Region and enter a CIF number.");
            return;
        }

        setLoading(true);
        setError("");
        setResponse(null);
        setShowOutput(false);

        const userToken = localStorage.getItem("userToken");
        const url = `http://localhost:5050/mod_acc`;

        try {
            const res = await fetch(url, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${userToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    region: region,
                    user_input: cif
                })
            });

            if (!res.ok) {
                throw new Error(
                    `API returned an error: ${res.status} ${res.statusText}`
                );
            }

            const data = await res.json();
            console.log("API Response Data:", data);

            setResponse(data);

            if (data.error || data.detail) {
                setError(data.error || data.detail);
            }

            setShowOutput(true);

        } catch (err) {
            console.error("Fetch error:", err);
            setError(err.message);
            setResponse({ error: err.message, status: "Failed" });
            setShowOutput(true);
        } finally {
            setLoading(false);
        }
    };

    const handleManualReset = () => {
        setCif("");
        setRegion("");
        setResponse(null);
        setError("");
        setShowOutput(false);
    };

    return (
        <div>
            <div style={styles.pageHeader}>
                <div>
                    <h1 style={styles.pageTitle}>Create MOD Account</h1>
                    <p style={styles.pageSubtitle}>Generate MOD accounts for testing</p>
                </div>
            </div>

            <div style={styles.formCard}>
                <div style={styles.formGrid}>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Region</label>
                        <select
                            value={region}
                            onChange={(e) => setRegion(e.target.value)}
                            style={styles.select}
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
                        <label style={styles.label}>CIF / Input Number</label>
                        <input
                            type="text"
                            value={cif}
                            onChange={(e) => setCif(e.target.value)}
                            style={styles.input}
                            placeholder="Enter CIF number"
                        />
                    </div>
                </div>

                <div style={{ display: "flex", gap: "10px" }}>
                    <button
                        onClick={handleSubmit}
                        style={styles.primaryButton}
                        disabled={loading || !region || !cif}
                    >
                        {loading ? "Submitting..." : "Submit"}
                    </button>

                    <button
                        onClick={handleManualReset}
                        style={styles.secondaryButton}
                    >
                        Reset Form
                    </button>
                </div>
            </div>

            {(error || showOutput) && (
                <div style={styles.resultsCard}>
                    {error && <div style={styles.errorMsg}>{error}</div>}

                    {response && response.status === "success" && response.response && (
                        <div style={styles.resultsList}>
                            <div style={styles.resultItem}>
                                <div style={styles.resultContent}>
                                    <p style={{ fontSize: "16px", fontWeight: "600", color: "#059669", marginBottom: "8px" }}>
                                        ✓ Success
                                    </p>
                                    <p><strong>MOD Account Number:</strong> {response.response}</p>
                                    <p><strong>Region:</strong> {response.region}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {(response?.error || response?.detail) && (
                        <div style={styles.errorMsg}>
                            <strong>Error:</strong> {
                                Array.isArray(response.detail)
                                    ? response.detail.map((err, i) => <div key={i}>{err.msg || JSON.stringify(err)}</div>)
                                    : typeof (response.detail || response.error) === 'object'
                                        ? JSON.stringify(response.detail || response.error)
                                        : (response.detail || response.error)
                            }
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
