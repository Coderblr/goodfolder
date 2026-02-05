import { useState } from "react";
import { styles } from "../../../styles/AppStyles";
import "./PanCifView.css";

export default function PanCifView() {
    const [region, setRegion] = useState('O');
    // added acc_typr, first name and last name
    const [acc_type, setAccountType] = useState('PCIF');
    const [firstname, setFirstName] = useState('');
    const [lastname, setLastName] = useState('');
    // added pan and mobile
    const [pancard, setPan] = useState('');
    const [mobile_no, setMobile] = useState('');
    const [response, setResponse] = useState('');
    const [error, setError] = useState('');
    const [Loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResponse([]);
        const userToken = localStorage.getItem('userToken');

        try {
            const res = await fetch('http://localhost:5050/create_first_cif/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',

                    'Authorization': `Bearer ${userToken}`,
                },
                body: JSON.stringify({
                    region,
                    acc_type,
                    firstname,
                    lastname,
                    pancard,
                    mobile_no,
                }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.detail || 'Failed to generate cif  ');
            }

            const data = await res.json();
            console.log("API Response Data:", data);
            setResponse(data);
        } catch (err) {
            setError(err.message);
            console.error("Error amending cif:", err);
        } finally {
            setLoading(false);
        }
    };

    const downloadCsv = () => {
        if (!response || response.length === 0) {
            alert("No data to download.");
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,Customer Number\n";
        response.forEach((item) => {
            try {
                //const parsedResData = JSON.parse(item.res_data);
                csvContent += `"${parsedResData.CUSTOMER_NUMBER || ""}"\n`;
            } catch (e) {
                console.error("CSV parse error:", e);
            }
        });

        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csvContent));
        link.setAttribute("download", "cif_data.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div>
            <div style={styles.pageHeader}>
                <div>
                    <h1 style={styles.pageTitle}>CIF Creation</h1>
                    <p style={styles.pageSubtitle}>Generate Customer Information Files for testing</p>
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
                        <label style={styles.label}>Account Type</label>
                        <select value={acc_type} onChange={(e) => setAccountType(e.target.value)} style={styles.select}>
                            <option value="PCIF">Personal CIF Creation</option>
                            <option value="NPCIF">Non-Personal CIF Creation</option>
                        </select>
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>First Name</label>
                        <input
                            type="text"
                            value={firstname}
                            onChange={(e) => setFirstName(e.target.value)}
                            style={styles.input}
                            required
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Last Name</label>
                        <input
                            type="text"
                            value={lastname}
                            onChange={(e) => setLastName(e.target.value)}
                            style={styles.input}
                            required
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Pan Number</label>
                        <input
                            type="text"
                            value={pancard}
                            onChange={(e) => setPan(e.target.value)}
                            style={styles.input}
                            required
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Mobile Number</label>
                        <input
                            type="text"
                            value={mobile_no}
                            onChange={(e) => setMobile(e.target.value)}
                            style={styles.input}
                            required
                        />
                    </div>



                </div>

                {error && <div style={styles.errorMsg}>{error}</div>}

                <button onClick={handleSubmit} style={styles.primaryButton} disabled={Loading}>
                    {Loading ? "Generating..." : "Generate CIF Records"}
                </button>
            </div>

            {response && response.length > 0 && (
                <div style={styles.resultsCard}>
                    <div style={styles.resultsHeader}>
                        <h3 style={styles.resultsTitle}>Generated Records ({response.length})</h3>
                        <button onClick={downloadCsv} style={styles.downloadButton}>
                            Download CSV
                        </button>
                    </div>
                    <div style={styles.resultsList}>
                        {response.map((item, index) => {
                            try {
                                const parsedResData = JSON.parse(item.res_data);

                                // ADDED HERE
                                const showCifCreation = parsedResData?.ERROR_DESCRIPTION && parsedResData?.CIF_CREATION;
                                return (
                                    <div key={index} style={styles.resultItem}>
                                        <div style={styles.resultNumber}>{index + 1}</div>
                                        <div style={styles.resultContent}>
                                            <span style={styles.resultLabel}>Customer Number:</span>
                                            <span style={styles.resultValue}>{parsedResData.CUSTOMER_NUMBER}
                                                {parsedResData.ERROR_DESCRIPTION && <p style={styles.errorText}><strong>Error:</strong> {parsedResData.ERROR_DESCRIPTION}</p>}
                                                {/* added here */}
                                                <p style={styles.errorText}><strong>Journal no./Error:</strong> {parsedResData.CIF_CREATION}</p>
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
