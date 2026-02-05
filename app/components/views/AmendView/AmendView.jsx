"use client";
import { useState } from "react";
import { styles } from "../../../styles/AppStyles";
import "./AmendView.css";

export default function AmendView() {
    const [cif, setCif] = useState('');
    const [region, setRegion] = useState('');

    const [flag_mobile, setFlagMobile] = useState('');
    const [amend_mobile, setAmendMobile] = useState('');
    const [pan_no, setPan] = useState('');

    const [flagResponse, setFlagResponse] = useState(null);
    const [amendResponse, setAmendResponse] = useState(null);

    const [error, setError] = useState('');
    const [loadingFlag, setLoadingFlag] = useState(false);
    const [loadingAmend, setLoadingAmend] = useState(false);

    // Retrieve token (ensure it's available only on client)
    const getUserToken = () => {
        if (typeof window !== "undefined") {
            return localStorage.getItem('userToken');
        }
        return null;
    };

    const handleCifAmendFlag = async (e) => {
        e.preventDefault();
        setLoadingFlag(true);
        setError('');
        setFlagResponse(null);

        const userToken = getUserToken();

        try {
            const res = await fetch('http://localhost:5050/cif_amend_flag', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userToken}`,
                },
                body: JSON.stringify({
                    cif,
                    mobile: flag_mobile,
                    server: region,
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || 'CIF Amend Flag failed');
            }

            const data = await res.json();
            setFlagResponse(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoadingFlag(false);
        }
    }

    const handleAmendCifAccount = async (e) => {
        e.preventDefault();
        setLoadingAmend(true);
        setError('');
        setAmendResponse(null);

        const userToken = getUserToken();

        try {
            const res = await fetch('http://localhost:5050/amend_cif_account/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userToken}`,
                },
                body: JSON.stringify({
                    cif,
                    region,
                    pan_no,
                    mobile_no: amend_mobile,
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || 'Amend CIF Account failed');
            }

            const data = await res.json();
            setAmendResponse(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoadingAmend(false);
        }
    }

    return (
        <div>
            {/* ===== HEADER ===== */}
            <div style={styles.pageHeader}>
                <div>
                    <h1 style={styles.pageTitle}>Create Amendment</h1>
                    <p style={styles.pageSubtitle}>Amend to existing cif</p>
                </div>
            </div>

            {/* ================= CIF AMEND FLAG BLOCK ================= */}
            <div style={{ marginBottom: "32px" }}>
                <div style={styles.formCard}>
                    <h3 style={styles.resultsTitle}>Verify Mobile Number</h3>

                    <form onSubmit={handleCifAmendFlag}>
                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>CIF</label>
                                <input
                                    value={cif}
                                    onChange={(e) => setCif(e.target.value)}
                                    style={styles.input}
                                    required
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Region</label>
                                <select
                                    value={region}
                                    onChange={(e) => setRegion(e.target.value)}
                                    style={styles.select}
                                    required
                                >
                                    <option value="">Select Region</option>
                                    <option value="O">O - UAT</option>
                                    <option value="X">X - UAT</option>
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

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Mobile Number</label>
                                <input
                                    value={flag_mobile}
                                    onChange={(e) => setFlagMobile(e.target.value)}
                                    style={styles.input}
                                    required
                                />
                            </div>
                        </div>

                        <button style={styles.primaryButton} disabled={loadingFlag}>
                            {loadingFlag ? 'Submitting...' : 'Submit'}
                        </button>
                    </form>
                </div>

                {flagResponse && (
                    <div style={{ ...styles.resultsCard, marginTop: "16px" }}>
                        <h3 style={styles.resultsTitle}>Mobile Number Verified</h3>
                        <p><strong>Remarks:</strong> {flagResponse.extracted || "N/A"}</p>
                    </div>
                )}
            </div>

            {/* ================= AMEND CIF ACCOUNT BLOCK ================= */}
            <div>
                <div style={styles.formCard}>
                    <h3 style={styles.resultsTitle}>Amend CIF Account</h3>

                    <form onSubmit={handleAmendCifAccount}>
                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>CIF</label>
                                <input
                                    value={cif}
                                    onChange={(e) => setCif(e.target.value)}
                                    style={styles.input}
                                    required
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Region</label>
                                <select
                                    value={region}
                                    onChange={(e) => setRegion(e.target.value)}
                                    style={styles.select}
                                    required
                                >
                                    <option value="">Select Region</option>
                                    <option value="O">O - UAT</option>
                                    <option value="X">X - UAT</option>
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

                            <div style={styles.formGroup}>
                                <label style={styles.label}>PAN Number</label>
                                <input
                                    value={pan_no}
                                    onChange={(e) => setPan(e.target.value)}
                                    style={styles.input}
                                    required
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Mobile Number</label>
                                <input
                                    value={amend_mobile}
                                    onChange={(e) => setAmendMobile(e.target.value)}
                                    style={styles.input}
                                    required
                                />
                            </div>
                        </div>

                        <button style={styles.primaryButton} disabled={loadingAmend}>
                            {loadingAmend ? 'Submitting...' : 'Submit'}
                        </button>
                    </form>
                </div>

                {Array.isArray(amendResponse) && amendResponse.length > 0 && (
                    <div style={{ ...styles.resultsCard, marginTop: "16px" }}>
                        <h3 style={styles.resultsTitle}>Amend CIF Result</h3>

                        <div style={styles.resultsList}>
                            {amendResponse.map((item, i) => {
                                let parsed = null;

                                if (item?.res_data) {
                                    try {
                                        parsed = JSON.parse(item.res_data);
                                    } catch {
                                        parsed = null;
                                    }
                                }

                                return (
                                    <div key={i} style={styles.resultItem}>
                                        {parsed ? (
                                            <>
                                                {parsed.CUSTOMER_AMEND && (
                                                    <p><strong>JOURNAL NUMBER:</strong> {parsed.CUSTOMER_AMEND}</p>
                                                )}
                                            </>
                                        ) : (
                                            <p style={styles.errorText}>
                                                {item.res_data || "Invalid response format"}
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {error && <div style={styles.errorMsg}>{error}</div>}
        </div>
    );
}
