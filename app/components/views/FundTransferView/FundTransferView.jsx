"use client";
import { useState } from 'react';
import { styles } from '../../../styles/AppStyles';
import "./FundTransferView.css";

export default function FundTransferView() {
    const [transfer_type, setTransferType] = useState('');
    const [region, setRegion] = useState('');
    const [from_account, setFromAccount] = useState('');
    const [to_account, setToAccount] = useState('');
    const [txn_amt, setTxnAmt] = useState('');
    const [response, setResponse] = useState(null); // Changed to null initial to match usage
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    // Helper to get token safely
    const getUserToken = () => {
        if (typeof window !== "undefined") {
            return localStorage.getItem('userToken');
        }
        return null;
    };

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResponse(null);
        const userToken = getUserToken();

        try {
            const res = await fetch('http://localhost:5050/fund_transfer/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userToken}`,
                },
                body: JSON.stringify({
                    transfer_type: transfer_type,
                    region: region,
                    from_account: from_account,
                    to_account: to_account,
                    txn_amt: txn_amt,
                }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.detail || 'Failed to transfer fund');
            }

            const data = await res.json();
            console.log("API Response Data:", data);
            setResponse(data);
        } catch (err) {
            setError(err.message);
            console.error("Error transferring fund:", err);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <div style={styles.pageHeader}>
                <div>
                    <h1 style={styles.pageTitle}>Funds Transfer</h1>
                    <p style={styles.pageSubtitle}>Transfeering of Funds</p>
                </div>
            </div>

            <div style={styles.formCard}>
                <form onSubmit={handleSubmit}>
                    <div style={styles.formGrid}>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Transfer Type</label>
                            <select
                                value={transfer_type}
                                onChange={(e) => setTransferType(e.target.value)}
                                style={styles.select}
                                required
                            >
                                <option value="">Select Transfer Type</option>
                                <option value="bgl_to_bgl">BGL to BGL</option>
                                <option value="cust_to_cust">Customer to Customer</option>
                                <option value="cust_to_bgl">Customer to BGL</option>
                                <option value="bgl_to_cust">BGL to Customer</option>
                            </select>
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
                                <option value="0">O - UAT</option>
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
                            <label style={styles.label}>From Account Number</label>
                            <input
                                type="text"
                                value={from_account}
                                onChange={(e) => setFromAccount(e.target.value)}
                                style={styles.input}
                                required
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>To Account Number</label>
                            <input
                                type="text"
                                value={to_account}
                                onChange={(e) => setToAccount(e.target.value)}
                                style={styles.input}
                                required
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Transaction Amount</label>
                            <input
                                type="text"
                                value={txn_amt}
                                onChange={(e) => setTxnAmt(e.target.value)}
                                style={styles.input}
                            />
                        </div>

                    </div>

                    <button onClick={handleSubmit} style={styles.primaryButton} disabled={loading}>
                        {loading ? "Transferring..." : "Transfer Funds"}
                    </button>

                </form>
            </div>

            {(error || response) && (
                <div style={styles.resultsCard}>
                    {error && <div style={styles.errorMsg}>{error}</div>}

                    {response && (
                        <>
                            <div style={styles.resultsHeader}>
                                <h3 style={styles.resultsTitle}>API Response</h3>
                            </div>
                            <div style={{ ...styles.resultsList, overflowX: 'auto' }}>
                                <pre style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '6px' }}>
                                    {JSON.stringify(response, null, 2)}
                                </pre>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
