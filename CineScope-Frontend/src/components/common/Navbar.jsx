
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "../../assets/styles/Navbar.css";

function Navbar() {
    const {
        user,
        isAuthenticated,
        loading,
        logout
    } = useAuth();

    const [menuOpen, setMenuOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const navigate = useNavigate();
    const profileMenuRef = useRef(null);

    // Backend Base URL
    const API_BASE_URL = (
        import.meta.env.VITE_API_BASE_URL || ""
    ).replace(/\/index\.php\/api\/v1\/?$/, "");

    // Profile Image URL
    const getProfileImageUrl = (imagePath) => {
        if (!imagePath) return null;

        if (
            imagePath.startsWith("http://") ||
            imagePath.startsWith("https://")
        ) {
            return imagePath;
        }

        return `${API_BASE_URL}/${imagePath.replace(/^\/+/, "")}`;
    };

    const profileImage = getProfileImageUrl(user?.profile_image);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                profileMenuRef.current &&
                !profileMenuRef.current.contains(event.target)
            ) {
                setProfileMenuOpen(false);
            }
        };

        const handleEscapeKey = (event) => {
            if (event.key === "Escape") {
                setProfileMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscapeKey);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscapeKey);
        };
    }, []);

    // Handle Logout
    const handleLogout = async () => {
        try {
            setLoggingOut(true);

            await logout();

            setMenuOpen(false);
            setProfileMenuOpen(false);

            navigate("/", { replace: true });

        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setLoggingOut(false);
        }
    };

    // Close Mobile Menu
    const closeMenu = () => {
        setMenuOpen(false);
        setProfileMenuOpen(false);
    };

    return (
        <nav className="navbar">

            <div className="navbar-container">

                {/* Logo */}
                <Link
                    to="/"
                    className="navbar-logo"
                    onClick={closeMenu}
                >
                    Cine<span>Scope</span>
                </Link>

                {/* Mobile Menu Button */}
                <button
                    className="navbar-menu-btn"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                {/* Navigation Content */}
                <div className={`navbar-content ${menuOpen ? "active" : ""}`}>

                    <div className="navbar-links">

                        <NavLink to="/" end onClick={closeMenu}>
                            Home
                        </NavLink>

                        <NavLink to="/movies" onClick={closeMenu}>
                            Movies
                        </NavLink>

                        {!loading && isAuthenticated && (
                            <>
                                <NavLink to="/watchlist" onClick={closeMenu}>
                                    Watchlist
                                </NavLink>

                                <NavLink to="/favourites" onClick={closeMenu}>
                                    Favourites
                                </NavLink>

                                <NavLink to="/ratings" onClick={closeMenu}>
                                    My Ratings
                                </NavLink>

                                <NavLink to="/reviews" onClick={closeMenu}>
                                    My Reviews
                                </NavLink>
                            </>
                        )}

                    </div>

                    {/* Authentication Section */}
                    <div className="navbar-auth">

                        {/* Guest User */}
                        {!loading && !isAuthenticated && (
                            <>
                                <Link
                                    to="/login"
                                    className="navbar-login"
                                    onClick={closeMenu}
                                >
                                    Login
                                </Link>

                                <Link
                                    to="/register"
                                    className="navbar-signup"
                                    onClick={closeMenu}
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}

                        {/* Authenticated User */}
                        {!loading && isAuthenticated && (
                            <div
                                className="navbar-user-menu"
                                ref={profileMenuRef}
                            >

                                {/* Admin Panel */}
                                {user?.role?.toLowerCase() === "admin" && (
                                    <Link
                                        to="/admin/dashboard"
                                        className="navbar-admin"
                                        onClick={closeMenu}
                                    >
                                        Admin Panel
                                    </Link>
                                )}

                                {/* Profile Toggle */}
                                <button
                                    type="button"
                                    className="navbar-profile-toggle"
                                    onClick={() =>
                                        setProfileMenuOpen(prev => !prev)
                                    }
                                    aria-label="Toggle profile menu"
                                    aria-expanded={profileMenuOpen}
                                >
                                    {profileImage ? (
                                        <img
                                            src={profileImage}
                                            alt="Profile"
                                            className="navbar-profile-avatar"
                                        />
                                    ) : (
                                        <span className="navbar-profile-avatar navbar-avatar-placeholder">
                                            <i className="bi bi-person-fill"></i>
                                        </span>
                                    )}

                                    <span className="navbar-profile-name">
                                        {user?.name || "My Account"}
                                    </span>

                                    <i
                                        className={`bi bi-chevron-down navbar-dropdown-arrow ${
                                            profileMenuOpen ? "open" : ""
                                        }`}
                                    ></i>
                                </button>

                                {/* Profile Dropdown */}
                                {profileMenuOpen && (
                                    <div className="navbar-profile-dropdown">

                                        <div className="navbar-dropdown-user">

                                            {profileImage ? (
                                                <img
                                                    src={profileImage}
                                                    alt="Profile"
                                                    className="navbar-dropdown-avatar"
                                                />
                                            ) : (
                                                <span className="navbar-dropdown-avatar navbar-avatar-placeholder">
                                                    <i className="bi bi-person-fill"></i>
                                                </span>
                                            )}

                                            <div className="navbar-dropdown-user-info">
                                                <strong>
                                                    {user?.name || "User"}
                                                </strong>

                                                <span>
                                                    {user?.email}
                                                </span>
                                            </div>

                                        </div>

                                        <div className="navbar-dropdown-divider"></div>

                                        {/* My Profile */}
                                        <Link
                                            to="/profile"
                                            className="navbar-dropdown-item"
                                            onClick={closeMenu}
                                        >
                                            <i className="bi bi-person"></i>
                                            My Profile
                                        </Link>

                                        {/* Logout */}
                                        <button
                                            type="button"
                                            className="navbar-dropdown-item navbar-dropdown-logout"
                                            onClick={handleLogout}
                                            disabled={loggingOut}
                                        >
                                            <i className="bi bi-box-arrow-right"></i>

                                            {loggingOut
                                                ? "Logging out..."
                                                : "Logout"}
                                        </button>

                                    </div>
                                )}

                            </div>
                        )}

                        {/* Loading */}
                        {loading && (
                            <span className="navbar-loading">
                                Loading...
                            </span>
                        )}

                    </div>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
