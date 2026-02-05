"use client";
import { useState, useEffect } from "react";
import { Menu, LogOut } from "lucide-react";
import "./Dashboard.css";
import Sidebar from "../Sidebar/Sidebar";

// ---- VIEWS IMPORTS ----
import HomeView from "../views/HomeView/HomeView";
import CifCreationView from "../views/CifCreationView/CifCreationView";
import DepositAccountView from "../views/DepositAccountView/DepositAccountView";
import LoanAccountView from "../views/LoanAccountView/LoanAccountView";
import CcodAccountView from "../views/CcodAccountView/CcodAccountView";
import CkycView from "../views/CkycView/CkycView";
import SocialAttributeView from "../views/SocialAttributeView/SocialAttributeView";
import AmendView from "../views/AmendView/AmendView";
import PanCifView from "../views/PanCifView/PanCifView";
import FundTransferView from "../views/FundTransferView/FundTransferView";
import PpfView from "../views/PpfView/PpfView";
import RdView from "../views/RdView/RdView";
import FoView from "../views/FoView/FoView";
import ExcelBatchView from "../views/ExcelBatchView/ExcelBatchView";
import ModView from "../views/ModView/ModView";
import KccView from "../views/KccView/KccView";
import NocView from "../views/NocView/NocView";
import ErrorResolverView from "../views/ErrorResolverView/ErrorResolverView";
import TesterResetView from "../views/TellerResetView/TellerResetView";
import TellerSignonView from "../views/TellerSignonView/TellerSignonView";

// ---- ADMIN IMPORTS ----
import AdminDashboard from "../admin/AdminDashboard/AdminDashboard";
import UserManagement from "../admin/UserManagement/UserManagement";
import ActivityLogs from "../admin/ActivityLogs/ActivityLogs";

export default function Dashboard({ user, onLogout }) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeService, setActiveService] = useState("home");

    // Logic: 1 = Admin, others = User (Restrict access)
    const isAdmin = user?.department_code === 0 || user?.role === 'admin' || user?.userType === 1;

    // Protect Admin Routes
    useEffect(() => {
        if (!isAdmin && ["admin_dashboard", "user_management", "activity_logs", "tellerreset", "tellersignon"].includes(activeService)) {
            setActiveService("home");
        }
    }, [activeService, isAdmin]);

    const renderContent = () => {
        switch (activeService) {
            case "home":
                return isAdmin ? <AdminDashboard /> : <HomeView user={user} />;

            // ---- ADMIN PANEL ----
            case "admin_dashboard": return <AdminDashboard />;
            case "user_management": return <UserManagement />;
            case "activity_logs": return <ActivityLogs />;

            // ---- TELLER OPS (Admin Only) ----
            case "tellerreset": return <TesterResetView />;
            case "tellersignon": return <TellerSignonView />;

            // ---- CUSTOMER OPS ----
            case "cif": return <CifCreationView />;
            case "pancif": return <PanCifView />;
            case "ckyc": return <CkycView />;
            case "social": return <SocialAttributeView />;
            case "amend": return <AmendView />;
            case "noc": return <NocView />;

            // ---- ACCOUNT OPS ----
            case "deposit": return <DepositAccountView />;
            case "loan": return <LoanAccountView />;
            case "ccod": return <CcodAccountView />;
            case "ppf": return <PpfView />;
            case "mod": return <ModView />;
            case "rd": return <RdView />;
            case "kcc": return <KccView />;

            // ---- OTHERS ----
            case "fo": return <FoView />;
            case "fundtransfer": return <FundTransferView />;
            case "excel": return <ExcelBatchView />;
            case "error": return <ErrorResolverView />;

            default:
                return <HomeView user={user} />;
        }
    };

    return (
        <div className="dashboard-container">
            {/* TOP NAVBAR */}
            <nav className="dashboard-nav">
                <div className="dash-nav-left">
                    <button onClick={() => setSidebarOpen(!sidebarOpen)} className="menu-toggle-btn">
                        <Menu size={24} />
                    </button>
                    <div className="nav-brand">
                        <div className="logo-circle">SBI</div>
                        <span className="brand-text">Test Data Platform</span>
                    </div>
                </div>

                <div className="dash-nav-right">
                    <div className="user-info">
                        <div className="user-avatar">
                            {user?.first_name?.[0] || user?.firstName?.[0] || "U"}
                        </div>
                        <div className="user-details">
                            <span className="user-name">{user?.first_name || user?.firstName} {user?.last_name || user?.lastName}</span>
                            <span className="user-dept">Dept: {user?.department_code || user?.departmentCode}</span>
                        </div>
                    </div>
                    <button onClick={onLogout} className="logout-nav-btn" title="Logout">
                        <LogOut size={18} />
                    </button>
                </div>
            </nav>

            {/* MAIN CONTENT AREA */}
            <div className="main-layout">
                <div style={{ width: sidebarOpen ? '280px' : '0', overflow: 'hidden', transition: 'width 0.3s ease' }}>
                    <Sidebar
                        user={user}
                        activeService={activeService}
                        setActiveService={setActiveService}
                    />
                </div>

                <main className="content-area">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
}
