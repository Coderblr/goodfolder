import { useState, useEffect } from "react";
import { styles } from "../../../styles/AppStyles";
import { Lock, Unlock, Trash2, UserCog, Search } from "lucide-react";
import "./UserManagement.css";

export default function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem("userToken");
            const res = await fetch("http://localhost:5050/admin/users", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (username, action) => {
        if (!confirm(`Are you sure you want to ${action} user ${username}?`)) return;

        try {
            const token = localStorage.getItem("userToken");
            const method = action === "delete" ? "DELETE" : "POST";
            const url = action === "delete"
                ? `http://localhost:5050/admin/users/${username}`
                : `http://localhost:5050/admin/users/${username}/${action}`; // lock or unlock

            const res = await fetch(url, {
                method: method,
                headers: { "Authorization": `Bearer ${token}` }
            });

            if (res.ok) {
                setMessage(`User ${username} ${action}ed successfully`);
                fetchUsers(); // Refresh list
                setTimeout(() => setMessage(""), 3000);
            } else {
                const err = await res.json();
                alert(err.detail);
            }
        } catch (err) {
            console.error(err);
            alert("Action failed");
        }
    };

    const filteredUsers = users.filter(u =>
        u.username.toLowerCase().includes(filter.toLowerCase()) ||
        u.firstName.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>User Management</h1>
                <p style={styles.subtitle}>Manage system access and authentication</p>
            </div>

            {message && (
                <div className="message-box">
                    {message}
                </div>
            )}

            <div className="search-container">
                <input
                    type="text"
                    placeholder="Search users..."
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="search-input"
                />
                <Search size={18} className="search-icon" />
            </div>

            <div className="table-container">
                <table className="user-table">
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Role</th>
                            <th>Department</th>
                            <th>Status</th>
                            <th>Last Login</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(user => (
                            <tr key={user.username}>
                                <td>
                                    <div className="user-name">{user.firstName} {user.lastName}</div>
                                    <div className="user-handle">@{user.username}</div>
                                </td>
                                <td>
                                    <span className={`role-badge ${user.role === "admin" ? "admin" : "user"}`}>
                                        {user.role.toUpperCase()}
                                    </span>
                                </td>
                                <td>{user.departmentCode}</td>
                                <td>
                                    {user.isLocked ? (
                                        <span className="status-locked">
                                            <Lock size={14} /> Locked
                                        </span>
                                    ) : (
                                        <span className="status-active">
                                            <Unlock size={14} /> Active
                                        </span>
                                    )}
                                </td>
                                <td>{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "Never"}</td>
                                <td>
                                    <div className="actions-cell">
                                        {user.role !== "admin" && (
                                            <button onClick={() => handleAction(user.username, "promote")} title="Promote to Admin" className="action-btn promote">
                                                <UserCog size={18} />
                                            </button>
                                        )}
                                        {user.isLocked ? (
                                            <button onClick={() => handleAction(user.username, "unlock")} title="Unlock" className="action-btn unlock">
                                                <Unlock size={18} />
                                            </button>
                                        ) : (
                                            <button onClick={() => handleAction(user.username, "lock")} title="Lock" className="action-btn lock">
                                                <Lock size={18} />
                                            </button>
                                        )}
                                        <button onClick={() => handleAction(user.username, "delete")} title="Delete" className="action-btn delete">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
