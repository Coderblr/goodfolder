"use client";
import { useState } from "react";
import {
    Home, FileText, DollarSign, User, TrendingUp, Shield,
    CreditCard, Bug, Users, TicketCheck, Landmark,
    WalletCards, ShieldPlus, Sheet, UserRound, LogOut
} from "lucide-react";
import "./Sidebar.css";

/* -------------------- MENU CONFIGURATION -------------------- */
const SERVICE_CATEGORIES = [
    {
        id: "dashboard",
        name: "Dashboard",
        icon: <Home size={18} />,
        services: [{ id: "home", name: "Dashboard", icon: <Home size={16} /> }],
        adminOnly: false
    },
    {
        id: "teller",
        name: "Teller Operations",
        icon: <UserRound size={18} />,
        services: [
            { id: "tellerreset", name: "Teller Reset", icon: <UserRound size={16} /> },
            { id: "tellersignon", name: "Teller Signon", icon: <UserRound size={16} /> }
        ],
        adminOnly: true // ONLY ADMIN SEES THIS
    },
    {
        id: "customer",
        name: "Customer Operations",
        icon: <Users size={18} />,
        services: [
            { id: "cif", name: "CIF Creation", icon: <FileText size={16} /> },
            { id: "pancif", name: "CIF WITH PAN", icon: <TicketCheck size={16} /> },
            { id: "ckyc", name: "CKYC", icon: <Shield size={16} /> },
            { id: "social", name: "Social Attribute", icon: <Users size={16} /> },
            { id: "amend", name: "Amend", icon: <FileText size={16} /> },
            { id: "noc", name: "NOC", icon: <ShieldPlus size={16} /> }
        ],
        adminOnly: false
    },
    {
        id: "accounts",
        name: "Account Management",
        icon: <User size={18} />,
        services: [
            { id: "deposit", name: "Deposit Account", icon: <DollarSign size={16} /> },
            { id: "loan", name: "Loan Account", icon: <TrendingUp size={16} /> },
            { id: "ccod", name: "CCOD Account", icon: <CreditCard size={16} /> },
            { id: "ppf", name: "PPF", icon: <Landmark size={16} /> },
            { id: "mod", name: "MOD", icon: <FileText size={16} /> },
            { id: "rd", name: "RD", icon: <WalletCards size={16} /> },
            { id: "kcc", name: "KCC", icon: <FileText size={16} /> }
        ],
        adminOnly: false
    },
    {
        id: "multiCif",
        name: "Multiple CIF with Deposit Account",
        icon: <UserRound size={18} />,
        services: [
            { id: "fo", name: "Multiple CIF & Deposit", icon: <UserRound size={16} /> }
        ],
        adminOnly: false
    },
    {
        id: "financial",
        name: "Financial Services",
        icon: <DollarSign size={18} />,
        services: [
            { id: "fundtransfer", name: "Fund Transfer", icon: <TrendingUp size={16} /> }
        ],
        adminOnly: false
    },
    {
        id: "reporting",
        name: "Excel Batch Processing",
        icon: <Sheet size={18} />,
        services: [
            { id: "excel", name: "Excel Batch", icon: <Sheet size={16} /> }
        ],
        adminOnly: false
    },
    {
        id: "error",
        name: "Error Resolution Centre",
        icon: <Bug size={18} />,
        services: [
            { id: "error", name: "Error Resolution", icon: <Bug size={16} /> }
        ],
        adminOnly: false
    },
    {
        id: "admin",
        name: "Admin Panel",
        icon: <Shield size={18} />,
        services: [
            { id: "admin_dashboard", name: "Dashboard", icon: <Home size={16} /> },
            { id: "user_management", name: "User Management", icon: <Users size={16} /> },
            { id: "activity_logs", name: "Activity Logs", icon: <FileText size={16} /> }
        ],
        adminOnly: true // ONLY ADMIN SEES THIS
    }
];

export default function Sidebar({ user, activeService, setActiveService }) {
    const [expandedCategory, setExpandedCategory] = useState(null);

    // Check if user is admin (userType === 1)
    const isAdmin = user?.department_code === 0 || user?.role === 'admin' || user?.userType === 1;

    // Filter categories based on logic
    const filteredCategories = SERVICE_CATEGORIES.filter(category => {
        if (category.adminOnly && !isAdmin) {
            return false; // Hide if admin only and user is not admin
        }
        return true;
    });

    const toggleCategory = (id) =>
        setExpandedCategory(prev => (prev === id ? null : id));

    // Check if a category is active based on its sub-services
    const isCategoryActive = (category) =>
        category.services.some(s => s.id === activeService);

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <p className="sidebar-label">MAIN MENU</p>
            </div>

            <div className="sidebar-nav">
                {filteredCategories.map(category => {
                    const hasMultiple = category.services.length > 1;
                    const isActive = expandedCategory === category.id || isCategoryActive(category);

                    return (
                        <div key={category.id} className="menu-category">
                            {/* Main Category Button */}
                            <button
                                className={`nav-btn ${isActive ? 'active-category' : ''}`}
                                onClick={() =>
                                    hasMultiple
                                        ? toggleCategory(category.id)
                                        : setActiveService(category.services[0].id)
                                }
                            >
                                {category.icon}
                                <span style={{ flex: 1 }}>{category.name}</span>
                                {hasMultiple && (
                                    <span style={{ fontSize: '10px' }}>
                                        {expandedCategory === category.id ? '▼' : '▶'}
                                    </span>
                                )}
                            </button>

                            {/* Sub Menu Items */}
                            {hasMultiple && expandedCategory === category.id && (
                                <div className="sub-menu">
                                    {category.services.map(service => (
                                        <button
                                            key={service.id}
                                            className={`sub-menu-btn ${activeService === service.id ? 'active' : ''}`}
                                            onClick={() => setActiveService(service.id)}
                                        >
                                            {service.icon}
                                            {service.name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
