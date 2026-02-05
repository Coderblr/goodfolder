import {
    Users,
    Activity,
    Lock,
    TrendingUp
} from "lucide-react";
import { styles } from "../../../styles/AppStyles";
import { useState, useEffect } from "react";
import "./AdminDashboard.css";

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem("userToken");
            const res = await fetch("http://localhost:5050/admin/dashboard/stats", {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } catch (error) {
            console.error("Failed to fetch admin stats", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading">Loading admin stats...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>Admin Dashboard</h1>
                <p style={styles.subtitle}>Platform Overview & Statistics</p>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <StatCard
                    title="Total Users"
                    value={stats?.totalUsers || 0}
                    icon={<Users size={24} color="#1565C0" />}
                    color="#e3f2fd"
                />
                <StatCard
                    title="Active Users"
                    value={stats?.activeUsers || 0}
                    icon={<TrendingUp size={24} color="#2e7d32" />}
                    color="#e8f5e9"
                />
                <StatCard
                    title="Locked Accounts"
                    value={stats?.lockedUsers || 0}
                    icon={<Lock size={24} color="#c62828" />}
                    color="#ffebee"
                />
                <StatCard
                    title="Total Activities"
                    value={stats?.totalActivities || 0}
                    icon={<Activity size={24} color="#f9a825" />}
                    color="#fffde7"
                />
            </div>

            <div className="quick-actions-section">
                <h3 className="section-title">Quick Actions</h3>
                <div className="actions-row">
                    <button className="btn primary">Manage Users</button>
                    <button className="btn secondary">View Activity Logs</button>
                    <button className="btn secondary">System Settings</button>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon, color }) {
    return (
        <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: color }}>
                {icon}
            </div>
            <div>
                <p className="stat-title">{title}</p>
                <h2 className="stat-value">{value}</h2>
            </div>
        </div>
    );
}
