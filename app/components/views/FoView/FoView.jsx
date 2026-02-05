"use client";
import { useState } from "react";
import { styles } from "../../../styles/AppStyles";
import "./FoView.css";


export default function FoView() {
    const [region, setRegion] = useState("");
    const [no_cif, setNoCif] = useState();
    const [acc_type, setAccType] = useState('PCIF');
    const [category, setCategory] = useState('');
    const [p_code, setPCode] = useState('');
    const [seg_code, setSegCode] = useState('');
    const [no_acc, setNoAcc] = useState();
    const [response, setResponse] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setResponse(null);

        const userToken = localStorage.getItem('userToken');
        try {
            const res = await fetch(`http://localhost:5050/full_onboarding/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",

                    'Authorization': `Bearer ${userToken}`,
                },
                body: JSON.stringify({
                    region: region,
                    no_cif: parseInt(no_cif, 10),
                    acc_type: acc_type,
                    category: category,
                    p_code: p_code,
                    seg_code: seg_code,
                    no_acc: parseInt(no_acc, 10),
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
                setError(error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    const downloadCsv = () => {
        if (!response || !response.results || response.results.length === 0) {
            alert("No data to download.");
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "CIF Account Number,CIF RRN,CKYC Journal Number,CKYC RRN,Deposit Account Number,Deposit RRN,Status\n";

        response.results.forEach((result) => {
            if (result.deposit_accounts && result.deposit_accounts.length > 0) {
                result.deposit_accounts.forEach((dep) => {
                    csvContent += `"${result.cif_account_number || ""}","${result.cif_rrn || ""}","${result.ckyc_journal_number || ""}","${result.ckyc_rrn || ""}","${dep.account_number || ""}","${dep.rrn || ""}","${result.status || ""}"\n`;
                });
            } else {
                csvContent += `"${result.cif_account_number || ""}","${result.cif_rrn || ""}","${result.ckyc_journal_number || ""}","${result.ckyc_rrn || ""}","","","${result.status || ""}"\n`;
            }
        });

        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csvContent));
        link.setAttribute("download", "full_onboarding_data.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'success':
                return '#4caf50';
            case 'partial':
                return '#ff9800';
            case 'failed':
                return '#f44336';
            default:
                return '#757575';
        }
    };

    return (
        <div>
            <div style={styles.pageHeader}>
                <div>
                    <h1 style={styles.pageTitle}>CIF with Deposit Account Creation</h1>
                    <p style={styles.pageSubtitle}>Complete onboarding flow: CIF → CKYC → Deposit Account</p>
                </div>
            </div>

            <div style={styles.formCard}>
                <div style={styles.formGrid}>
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

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Number of CIF</label>
                        <input
                            type="number"
                            min="1"
                            max="10"
                            value={no_cif}
                            onChange={(e) => setNoCif(e.target.value)}
                            style={styles.input}
                            placeholder="no. of accounts u want (1-10)"
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Account Type</label>
                        <select value={acc_type} onChange={(e) => setAccType(e.target.value)} style={styles.select}>
                            <option value="PCIF">Personal CIF</option>
                            <option value="NPCIF">Non-Personal CIF</option>
                        </select>
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Category</label>
                        <input
                            type="text"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            style={styles.input}
                            placeholder="e.g., B"
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Product Code</label>
                        <input
                            type="text"
                            value={p_code}
                            onChange={(e) => setPCode(e.target.value)}
                            style={styles.input}
                            placeholder="e.g., 10111101"
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Segment Code</label>
                        <input
                            type="text"
                            value={seg_code}
                            onChange={(e) => setSegCode(e.target.value)}
                            style={styles.input}
                            placeholder="e.g., 0706"
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Number of Deposit Accounts</label>
                        <input
                            type="number"
                            min="1"
                            max="10"
                            value={no_acc}
                            onChange={(e) => setNoAcc(e.target.value)}
                            style={styles.input}
                            placeholder="Enter quantity (1-10)"
                        />
                    </div>
                </div>

                {error && <div style={styles.errorMsg}>{error}</div>}

                <button onClick={handleSubmit} style={styles.primaryButton} disabled={loading}>
                    {loading ? "Processing..." : "Start Full Onboarding"}
                </button>
            </div>

            {response && response.results && (
                <div style={styles.resultsCard}>
                    <div style={styles.resultsHeader}>
                        <h3 style={styles.resultsTitle}>{response.message}</h3>
                        <button onClick={downloadCsv} style={styles.downloadButton}>
                            Download CSV
                        </button>
                    </div>

                    <div style={styles.resultsList}>
                        {response.results.map((result, index) => (
                            <div key={index} style={{
                                ...styles.resultItem,
                                borderLeft: `4px solid ${getStatusColor(result.status)}`
                            }}>
                                <div style={styles.resultNumber}>{index + 1}</div>
                                <div style={{ flex: 1 }}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: '12px'
                                    }}>
                                        <span style={{
                                            ...styles.resultLabel,
                                            fontSize: '14px',
                                            fontWeight: '600',
                                            color: getStatusColor(result.status)
                                        }}>
                                            Status: {result.status.toUpperCase()}
                                        </span>
                                    </div>

                                    {result.cif_account_number && (
                                        <div style={{ marginBottom: '8px' }}>
                                            <span style={styles.resultLabel}>CIF Account:</span>
                                            <span style={styles.resultValue}>{result.cif_account_number}</span>
                                            <span style={{ ...styles.resultLabel, marginLeft: '16px', fontSize: '12px', color: '#666' }}>
                                                RRN: {result.cif_rrn}
                                            </span>
                                        </div>
                                    )}

                                    {result.ckyc_journal_number && (
                                        <div style={{ marginBottom: '8px' }}>
                                            <span style={styles.resultLabel}>CKYC Journal:</span>
                                            <span style={styles.resultValue}>{result.ckyc_journal_number}</span>
                                            <span style={{ ...styles.resultLabel, marginLeft: '16px', fontSize: '12px', color: '#666' }}>
                                                RRN: {result.ckyc_rrn}
                                            </span>
                                        </div>
                                    )}

                                    {result.deposit_accounts && result.deposit_accounts.length > 0 && (
                                        <div style={{ marginTop: '12px' }}>
                                            <span style={{ ...styles.resultLabel, display: 'block', marginBottom: '8px' }}>
                                                Deposit Accounts ({result.deposit_accounts.length}):
                                            </span>
                                            {result.deposit_accounts.map((dep, depIndex) => (
                                                <div key={depIndex} style={{
                                                    backgroundColor: '#f5f5f5',
                                                    padding: '8px 12px',
                                                    borderRadius: '4px',
                                                    marginBottom: '6px',
                                                    fontSize: '13px'
                                                }}>
                                                    <div>
                                                        <strong>Account {depIndex + 1}:</strong> {dep.account_number}
                                                        <span style={{ marginLeft: '12px', color: '#666' }}>
                                                            RRN: {dep.rrn}
                                                        </span>
                                                    </div>
                                                    {dep.error_description && (
                                                        <div style={{ color: '#f44336', marginTop: '4px' }}>
                                                            Error: {dep.error_description}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {result.error && (
                                        <div style={{ ...styles.errorText, marginTop: '8px' }}>
                                            <strong>Error:</strong> {result.error}
                                        </div>
                                    )}

                                    {result.ckyc_error && (
                                        <div style={{ ...styles.errorText, marginTop: '8px' }}>
                                            <strong>CKYC Error:</strong> {result.ckyc_error}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {response && response.error && (
                <div style={styles.resultsCard}>
                    <div style={styles.errorText}>
                        <strong>Error:</strong> {response.error}
                        {response.details && <div style={{ marginTop: '8px' }}>{response.details}</div>}
                    </div>
                </div>
            )}
        </div>
    );
}
