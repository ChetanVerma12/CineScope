
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    FaUser,
    FaEnvelope,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaHome
} from "react-icons/fa";

import { useAuth } from "../context/AuthContext";
import "../assets/styles/Register.css";

function Register() {

    const navigate = useNavigate();
    const { register } = useAuth();

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

    // Handle Registration
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        const fullName = formData.fullName.trim();
        const email = formData.email.trim().toLowerCase();

        // Required Field Validation
        if (
            !fullName ||
            !email ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            setError("Please fill in all fields.");
            return;
        }

        // Name Validation
        if (fullName.length > 100) {
            setError("Name cannot exceed 100 characters.");
            return;
        }

        // Email Validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email) || email.length > 150) {
            setError("Please enter a valid email address.");
            return;
        }

        // Password Length Validation
        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        // Password Match Validation
        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setError("");
            setLoading(true);

            // Call Registration API
            const response = await register({
                name: fullName,
                email,
                password: formData.password
            });

            if (!response?.status) {
                throw new Error(
                    response?.message || "Registration failed."
                );
            }

            const registeredUser = response?.data?.user;

            if (!registeredUser || !response?.data?.access_token) {
                throw new Error(
                    "Registration response is incomplete."
                );
            }

            // Redirect after successful registration
            navigate("/", { replace: true });

        } catch (err) {

            const message =
                err.response?.data?.message ||
                err.message ||
                "Registration failed. Please try again.";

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

            <div className="auth-card register-card">

                <div className="auth-heading">
                    <h1>Create Account</h1>
                    <p>Join CineScope and discover amazing movies.</p>
                </div>

                <form onSubmit={handleSubmit}>

                    {/* Full Name */}
                    <div className="auth-input-group">
                        <label htmlFor="register-name">
                            Full Name
                        </label>

                        <div className="auth-input-wrapper">
                            <FaUser />

                            <input
                                id="register-name"
                                type="text"
                                name="fullName"
                                placeholder="Enter your full name"
                                value={formData.fullName}
                                onChange={handleChange}
                                autoComplete="name"
                                maxLength={100}
                                required
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div className="auth-input-group">
                        <label htmlFor="register-email">
                            Email Address
                        </label>

                        <div className="auth-input-wrapper">
                            <FaEnvelope />

                            <input
                                id="register-email"
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                maxLength={150}
                                required
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div className="auth-input-group">
                        <label htmlFor="register-password">
                            Password
                        </label>

                        <div className="auth-input-wrapper">
                            <FaLock />

                            <input
                                id="register-password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Minimum 8 characters"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength={8}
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
                                {showPassword
                                    ? <FaEyeSlash />
                                    : <FaEye />
                                }
                            </button>
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="auth-input-group">
                        <label htmlFor="register-confirm-password">
                            Confirm Password
                        </label>

                        <div className="auth-input-wrapper">
                            <FaLock />

                            <input
                                id="register-confirm-password"
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showConfirmPassword
                                    ? <FaEyeSlash />
                                    : <FaEye />
                                }
                            </button>
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                {/* Footer */}
                <div className="auth-footer">
                    <p>
                        Already have an account?
                        <Link to="/login"> Login</Link>
                    </p>
                </div>

            </div>

        </div>
    );
}

export default Register;
