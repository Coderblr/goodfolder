"use client";
import { FileText, DollarSign, Zap, User } from "lucide-react";
import { styles } from "../../../styles/AppStyles";
import "./HomeView.css";

export default function HomeView({ user }) {
    return (
        <div>
            <div style={styles.pageHeader}>
                <div>
                    <h1 style={styles.pageTitle}>Dashboard</h1>
                    <p style={styles.pageSubtitle}>Welcome back, {user?.firstName || "User"}! Here's your overview</p>
                </div>
            </div>

            <div style={styles.statsGrid}>
                <div style={styles.statCard}>
                    <div style={{ ...styles.statIcon, backgroundColor: "#e3f2fd" }}>
                        <FileText size={24} color="#003478" />
                    </div>
                    <div style={styles.statContent}>
                        <div style={styles.statLabel}>CIF Records</div>
                        <div style={styles.statValue}>0</div>
                    </div>
                </div>
                <div style={styles.statCard}>
                    <div style={{ ...styles.statIcon, backgroundColor: "#fff3e0" }}>
                        <DollarSign size={24} color="#f57c00" />
                    </div>
                    <div style={styles.statContent}>
                        <div style={styles.statLabel}>CCOD Accounts</div>
                        <div style={styles.statValue}>0</div>
                    </div>
                </div>
                <div style={styles.statCard}>
                    <div style={{ ...styles.statIcon, backgroundColor: "#e8f5e9" }}>
                        <Zap size={24} color="#2e7d32" />
                    </div>
                    <div style={styles.statContent}>
                        <div style={styles.statLabel}>Deposits</div>
                        <div style={styles.statValue}>0</div>
                    </div>
                </div>
            </div>

            <div style={styles.userProfileCard}>
                <div style={styles.profileHeader}>
                    <User size={24} color="#003478" />
                    <h2 style={styles.profileTitle}>Profile Information</h2>
                </div>
                <div style={styles.profileGrid}>
                    <div style={styles.profileItem}>
                        <span style={styles.profileLabel}>Username</span>
                        <span style={styles.profileValue}>{user?.username || "N/A"}</span>
                    </div>
                    <div style={styles.profileItem}>
                        <span style={styles.profileLabel}>First Name</span>
                        <span style={styles.profileValue}>{user?.firstName || "N/A"}</span>
                    </div>
                    <div style={styles.profileItem}>
                        <span style={styles.profileLabel}>Last Name</span>
                        <span style={styles.profileValue}>{user?.lastName || "N/A"}</span>
                    </div>
                    <div style={styles.profileItem}>
                        <span style={styles.profileLabel}>Department Code</span>
                        <span style={styles.profileValue}>{user?.departmentCode || "N/A"}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
