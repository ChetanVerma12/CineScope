
import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

import {
    FaLock,
    FaEye,
    FaEyeSlash,
    FaCheckCircle
} from "react-icons/fa";

import { resetPassword } from "../services/authService";
import "../assets/styles/ResetPassword.css";

function ResetPassword() {

    const { token } = useParams();
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Check token
        if (!token) {
            setError("Invalid or missing password reset token.");
            return;
        }

        // Required Validation
        if (!password || !confirmPassword) {
            setError("Please fill in both password fields.");
            return;
        }

        // Password Length Validation
        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        // Password Match Validation
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setError("");
            setLoading(true);

            // Call Reset Password API
            await resetPassword(token, password);

            setSuccess(true);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Password reset failed. Your link may be invalid or expired."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="reset-password-page">

            <div className="reset-password-card">

                <div className="reset-password-icon">
                    <FaLock />
                </div>

                <div className="reset-password-heading">
                    <h1>Reset Password</h1>
                    <p>
                        Create a new password for your CineScope account.
                    </p>
                </div>

                {!success ? (

                    <form onSubmit={handleSubmit}>

                        {/* New Password */}
                        <div className="reset-password-field">

                            <label>New Password</label>

                            <div className="reset-password-input">
                                <FaLock />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter new password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setError("");
                                    }}
                                    autoComplete="new-password"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>

                        </div>

                        {/* Confirm Password */}
                        <div className="reset-password-field">

                            <label>Confirm New Password</label>

                            <div className="reset-password-input">
                                <FaLock />

                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        setError("");
                                    }}
                                    autoComplete="new-password"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                    aria-label="Toggle confirm password visibility"
                                >
                                    {showConfirmPassword
                                        ? <FaEyeSlash />
                                        : <FaEye />}
                                </button>
                            </div>

                        </div>

                        {/* Error Message */}
                        {error && (
                            <p className="reset-password-error" role="alert">
                                {error}
                            </p>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            className="reset-password-submit"
                            disabled={loading}
                        >
                            {loading ? "Resetting Password..." : "Reset Password"}
                        </button>

                    </form>

                ) : (

                    <div className="reset-password-success">

                        <FaCheckCircle />

                        <h3>Password Reset Successful!</h3>

                        <p>
                            Your password has been updated successfully.
                            You can now login using your new password.
                        </p>

                        <button
                            onClick={() => navigate("/login", { replace: true })}
                        >
                            Go to Login
                        </button>

                    </div>

                )}

                {!success && (
                    <Link to="/login" className="reset-back-login">
                        Back to Login
                    </Link>
                )}

            </div>

        </section>
    );
}

export default ResetPassword;
