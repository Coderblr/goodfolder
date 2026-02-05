import { useState, useEffect } from "react";
import { styles } from "../../../styles/AppStyles";
import { Download, Filter } from "lucide-react";
import "./ActivityLogs.css";

export default function ActivityLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("");

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const token = localStorage.getItem("userToken");
            const res = await fetch("http://localhost:5050/admin/activities", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setLogs(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        const headers = ["ID", "User", "Action", "Timestamp", "Status", "Details"];
        const csvContent = [
            headers.join(","),
            ...logs.map(log => [
                log.id,
                log.username,
                log.action,
                log.timestamp,
                log.status,
                `"${JSON.stringify(log.details).replace(/"/g, '""')}"`
            ].join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `activity_logs_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    const filteredLogs = logs.filter(log =>
        log.username.toLowerCase().includes(filter.toLowerCase()) ||
        log.action.toLowerCase().includes(filter.toLowerCase())
    );

    if (loading) return <div className="loading">Loading logs...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={{ flex: 1 }}>
                    <h1 style={styles.title}>Activity Logs</h1>
                    <p style={styles.subtitle}>Audit trail of system usage</p>
                </div>
                <button onClick={handleExport} className="export-btn">
                    <Download size={18} />
                    Export CSV
                </button>
            </div>

            <div className="filter-container">
                <input
                    type="text"
                    placeholder="Filter by user or action..."
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="filter-input"
                />
                <Filter size={18} className="filter-icon" />
            </div>

            <div className="table-wrapper">
                <table className="logs-table">
                    <thead>
                        <tr>
                            <th>Time</th>
                            <th>User</th>
                            <th>Action</th>
                            <th>Details</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLogs.map(log => (
                            <tr key={log.id}>
                                <td>{new Date(log.timestamp).toLocaleString()}</td>
                                <td className="user-col">{log.username}</td>
                                <td>
                                    <span className="action-badge">
                                        {log.action}
                                    </span>
                                </td>
                                <td className="details-col">
                                    <span title={JSON.stringify(log.details, null, 2)}>
                                        {JSON.stringify(log.details)}
                                    </span>
                                </td>
                                <td>
                                    <span className={`status-text ${log.status}`}>
                                        {log.status.toUpperCase()}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredLogs.length === 0 && (
                    <div className="no-data">
                        No activities found matching your filter.
                    </div>
                )}
            </div>
        </div>
    );
}
