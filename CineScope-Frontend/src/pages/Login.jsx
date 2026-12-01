
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    FaEnvelope,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaUserShield,
    FaHome
} from "react-icons/fa";

import { useAuth } from "../context/AuthContext";
import "../assets/styles/Login.css";

function Login() {

    const navigate = useNavigate();
    const { login, loginAsAdmin } = useAuth();

    // Remember saved email, if available
    const [formData, setFormData] = useState(() => ({
        email: localStorage.getItem("cinescope_remembered_email") || "",
        password: ""
    }));

    const [role, setRole] = useState("user");
    const [rememberMe, setRememberMe] = useState(
        () => !!localStorage.getItem("cinescope_remembered_email")
    );

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setError("");
    };

    // Handle Role Change
    const handleRoleChange = (e) => {
        setRole(e.target.value);
        setError("");
    };

    // Handle Login
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        if (!formData.email.trim() || !formData.password) {
            setError("Please fill in all fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            setError("Please enter a valid email address.");
            return;
        }

        try {
            setError("");
            setLoading(true);

            const credentials = {
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            };

            let response;

            if (role === "admin") {
                response = await loginAsAdmin(credentials);
            } else {
                response = await login(credentials);
            }

            if (!response?.status) {
                throw new Error(
                    response?.message || "Login failed."
                );
            }

            const account = role === "admin"
                ? response?.data?.admin
                : response?.data?.user;

            if (!account) {
                throw new Error(
                    "Login successful, but account information was not received."
                );
            }

            // Remember email only, never store password
            if (rememberMe) {
                localStorage.setItem(
                    "cinescope_remembered_email",
                    credentials.email
                );
            } else {
                localStorage.removeItem("cinescope_remembered_email");
            }

            // Redirect according to selected role
            if (role === "admin") {
                navigate("/admin/dashboard", { replace: true });
            } else {
                navigate("/", { replace: true });
            }

        } catch (err) {

            const message =
                err.response?.data?.message ||
                err.message ||
                "Login failed. Please try again.";

            setError(message);

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            {/* Home Button */}
            <Link
                to="/"
                className="login-home-btn"
                title="Go to Home"
                aria-label="Go to Home"
            >
                <FaHome />
            </Link>

            <div className="auth-card">

                <div className="auth-heading">
                    <h1>Welcome Back!</h1>
                    <p>Login to continue your CineScope journey.</p>
                </div>

                <form onSubmit={handleSubmit}>

                    {/* Login Role */}
                    <div className="auth-input-group">

                        <label htmlFor="login-role">
                            Login As
                        </label>

                        <div className="auth-input-wrapper">

                            <FaUserShield />

                            <select
                                id="login-role"
                                name="role"
                                value={role}
                                onChange={handleRoleChange}
                                disabled={loading}
                                required
                            >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                            </select>

                        </div>

                    </div>

                    {/* Email */}
                    <div className="auth-input-group">

                        <label htmlFor="login-email">
                            Email Address
                        </label>

                        <div className="auth-input-wrapper">

                            <FaEnvelope />

                            <input
                                id="login-email"
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />

                        </div>

                    </div>

                    {/* Password */}
                    <div className="auth-input-group">

                        <label htmlFor="login-password">
                            Password
                        </label>

                        <div className="auth-input-wrapper">

                            <FaLock />

                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>

                        </div>

                    </div>

                    {/* Error Message */}
                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    {/* Login Options */}
                    <div className="auth-options">

                        <label
                            htmlFor="remember-me"
                            className="remember-me-label"
                        >
                            <input
                                id="remember-me"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                disabled={loading}
                            />
                            <span>Remember me</span>
                        </label>

                        {role === "user" && (
                            <Link to="/forgot-password">
                                Forgot Password?
                            </Link>
                        )}

                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading
                            ? "Logging in..."
                            : role === "admin"
                                ? "Login as Admin"
                                : "Login as User"
                        }
                    </button>

                </form>

                {/* Footer */}
                {role === "user" && (
                    <div className="auth-footer">
                        <p>
                            Don't have an account?
                            <Link to="/register"> Sign Up</Link>
                        </p>
                    </div>
                )}

            </div>

        </div>
    );
}

export default Login;
