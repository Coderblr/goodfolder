import { useState } from "react";
import { styles } from "../../../styles/AppStyles";
import "./SocialAttributeView.css";

export default function SocialAttributeView() {
    const [cif, setCif] = useState('');
    const [relcat, setRelcat] = useState('');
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
        // Using the consistent IP/Port from other components
        const url = 'http://localhost:5050/social_attribute/';

        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userToken}`,
                },
                body: JSON.stringify({
                    cif,
                    relcat,
                    region,
                }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.detail || 'Failed to create social attribute');
            }

            const data = await res.json();
            console.log("API Response Data:", data);
            setResponse(data);
        } catch (err) {
            setError(err.message);
            console.error("Error creating social attribute:", err);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <div style={styles.pageHeader}>
                <div>
                    <h1 style={styles.pageTitle}>Create Social Attribute</h1>
                    <p style={styles.pageSubtitle}>Manage social attributes for customers</p>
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
                            <label style={styles.label}>Relcat</label>
                            <input
                                type="text"
                                value={relcat}
                                onChange={(e) => setRelcat(e.target.value)}
                                style={styles.input}
                                required
                            />
                        </div>

                        {/* <div style={styles.formGroup}>
                            <label style={styles.label}>Relcat</label>
                            <select value={relcat} onChange={(e) => setRelcat(e.target.value)} style={styles.select}>
                                <option value="010101">010101:HINDU GENERAL</option>
                                <option value="010102">010102:HINDU SCHEDULED CASTE</option>
                                <option value="010103">010103:HINDU SCHEDULED TRIBE</option>
                                <option value="010104">010104:HINDU OTHER BACKWARD CASTE</option>
                                <option value="010201">010201:ISLAM GEN</option>
                                <option value="010301">010301:CHRISTIAN  GEN</option>
                                <option value="010401">010401:SIKH GEN</option>
                                <option value="010402">010402:SIKH SC</option>
                                <option value="010403">010403:SIKH ST</option>
                                <option value="010404">010404:SIKH OBC</option>
                                <option value="010501">010501:JAINS GEN</option>
                                <option value="010601">010601:BUDHIST GEN</option>
                                <option value="010602">010602:BUDHIST SC</option>
                                <option value="010603">010603:BUDHIST ST</option>
                                <option value="010604">010604:BUDHIST OBC</option>
                                <option value="010701">010701:ZORASTRIAN GEN</option>
                                <option value="010801">010801:BAHAIST GEN</option>
                                <option value="010901">010901:JUDAIST GEN</option>
                                <option value="011001">011001:AGNOSTICIST GEN</option>
                                <option value="019901">019901:OTHERS GENERAL</option>
                            </select>
                        </div> */}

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

                    <button type="submit" style={styles.primaryButton} disabled={loading}>
                        {loading ? 'Submitting...' : 'Submit'}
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
