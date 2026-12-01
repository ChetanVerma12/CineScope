
import { Outlet, NavLink, useNavigate } from "react-router-dom";

import "../assets/styles/AdminLayout.css";

import {
    FaHome,
    FaFilm,
    FaUsers,
    FaStar,
    FaComments,
    FaSignOutAlt
} from "react-icons/fa";

import { useAuth } from "../context/AuthContext";

function AdminLayout() {

    const navigate = useNavigate();
    const auth = useAuth();
    const { logout } = auth;

    // Get logged-in admin details
    const admin =
        auth.user ||
        auth.admin ||
        auth.currentUser ||
        auth.adminUser ||
        {};

    const adminName =
        admin.name ||
        admin.full_name ||
        admin.username ||
        admin.email ||
        "Admin";

    const avatarLetter = adminName.charAt(0).toUpperCase();

    // Handle Admin Logout
    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error("Logout Error:", error);
        } finally {
            navigate("/login", { replace: true });
        }
    };

    return (
        <div className="admin-layout">

            {/* Sidebar */}
            <aside className="admin-sidebar">

                <div className="admin-logo">
                    Cine<span>Scope</span>
                    <small>ADMIN PANEL</small>
                </div>

                <nav className="admin-navigation">

                    <NavLink to="/admin/dashboard" className="admin-nav-link">
                        <FaHome />
                        Dashboard
                    </NavLink>

                    <NavLink to="/admin/movies" className="admin-nav-link">
                        <FaFilm />
                        Movies
                    </NavLink>

                    <NavLink to="/admin/users" className="admin-nav-link">
                        <FaUsers />
                        Users
                    </NavLink>

                    <NavLink to="/admin/ratings" className="admin-nav-link">
                        <FaStar />
                        Ratings
                    </NavLink>

                    <NavLink to="/admin/reviews" className="admin-nav-link">
                        <FaComments />
                        Reviews
                    </NavLink>

                </nav>

                {/* Sidebar Bottom */}
                <div className="admin-sidebar-bottom">

                    <button
                        type="button"
                        className="admin-nav-link logout-link"
                        onClick={handleLogout}
                    >
                        <FaSignOutAlt />
                        Logout
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <div className="admin-main">

                <header className="admin-topbar">

                    <h2>Admin Dashboard</h2>

                    <div className="admin-user">

                        <div className="admin-avatar">
                            {avatarLetter}
                        </div>

                        <div className="admin-user-details">
                            <strong>{adminName}</strong>
                            <span>Admin Account</span>
                        </div>

                        <button
                            type="button"
                            className="admin-header-logout"
                            onClick={handleLogout}
                        >
                            <FaSignOutAlt />
                            Logout
                        </button>

                    </div>

                </header>

                {/* Page Content */}
                <main className="admin-content">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}

export default AdminLayout;
