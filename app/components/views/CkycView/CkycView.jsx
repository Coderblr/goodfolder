"use client";
import { useState } from "react";
import { styles } from "../../../styles/AppStyles";
import "./CkycView.css";

export default function CkycView() {
    const [cif, setCif] = useState('');
    const [category, setCategory] = useState('');
    const [region, setRegion] = useState('');
    const [response, setResponse] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResponse(null);
        const userToken = localStorage.getItem('userToken');

        try {
            const res = await fetch('http://localhost:5050/create_ckyc/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userToken}`,
                },
                body: JSON.stringify({
                    cif,
                    category,
                    region,
                }),
            });

            if (!res.ok) {
                if (res.status === 401 || res.status === 403) {
                    localStorage.removeItem('userToken');
                    setError('Session expired or unauthorized. Please log in again.');
                    window.location.reload();
                    return;
                }
                throw new Error(`API returned an error: ${res.status} ${res.statusText}`);
            }

            const data = await res.json();
            console.log("API Response Data:", data);
            setResponse(data);
        } catch (error) {
            console.error("Fetch error:", error);
            if (!error.message.includes('unauthorized')) {
                setResponse([{ res_data: JSON.stringify({ ERROR_DESCRIPTION: error.message }) }]);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div style={styles.pageHeader}>
                <div>
                    <h1 style={styles.pageTitle}>Create CKYC</h1>
                    <p style={styles.pageSubtitle}>Create Central KYC Records</p>
                </div>
            </div>

            <div style={styles.formCard}>
                <form onSubmit={handleSubmit}>
                    <div style={styles.formGrid}>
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
                            <label style={styles.label}>Category</label>
                            <input
                                type="text"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                style={styles.input}
                                required
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Region</label>
                            <select value={region} onChange={(e) => setRegion(e.target.value)} style={styles.select}>
                                <option value="X">X - UAT</option>
                                <option value="O">O - UAT</option>
                                <option value="Y">Y - UAT</option>
                                <option value="Z">Z - UAT</option>
                                <option value="K">K - Pre-Prod</option>
                                <option value="J">J - Pre-Prod</option>
                                <option value="R1">R1 - Pre-Prod</option>
                                <option value="Y2">Y2 - Pre-Prod</option>
                                <option value="L">L - Pre-Prod</option>
                                <option value="C">C - Pre-Prod</option>
                            </select>
                        </div>
                    </div>

                    {error && <div style={styles.errorMsg}>{error}</div>}

                    <button onClick={handleSubmit} style={styles.primaryButton} disabled={loading}>
                        {loading ? "Generating..." : "Generate CIF Records"}
                    </button>
                </form>
            </div>

            {response && response.length > 0 && (
                <div style={styles.resultsCard}>
                    <h3 style={styles.resultsTitle}>API Result</h3>

                    <div style={styles.resultsList}>
                        {response.map((item, index) => {
                            try {
                                const parsedResData = JSON.parse(item.res_data);
                                return (
                                    <div key={index} style={styles.resultItem}>
                                        <div style={styles.resultNumber}>{index + 1}</div>
                                        <div style={styles.resultContent}>
                                            <p><strong>RRN:</strong> {item.RRN}</p>
                                            <span style={styles.resultValue}>
                                                {parsedResData.REMARKS && <p><strong>REMARKS:</strong> {parsedResData.REMARKS}</p>}
                                                {parsedResData.JOURNAL_NUMBER && <p><strong>JOURNAL NUMBER:</strong> {parsedResData.JOURNAL_NUMBER}</p>}
                                                {parsedResData.ERROR_DESCRIPTION && <p style={styles.errorText}><strong>Error:</strong> {parsedResData.ERROR_DESCRIPTION}</p>}
                                            </span>
                                        </div>
                                    </div>
                                );
                            } catch (e) {
                                return (
                                    <div key={index} style={{ ...styles.resultItem, borderLeft: "3px solid #f44336" }}>
                                        <span style={styles.errorText}>Error: {item.res_data}</span>
                                    </div>
                                );
                            }
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
