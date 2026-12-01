
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    FaEnvelope,
    FaArrowLeft,
    FaLock,
    FaKey
} from "react-icons/fa";

import {
    forgotPassword,
    verifyResetCode,
    resetPassword
} from "../services/authService";

import "../assets/styles/ForgotPassword.css";

function ForgotPassword() {
    const navigate = useNavigate();

    const [step, setStep] = useState(1);

    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    // Step 1: Verify Registered Email
    const handleEmailSubmit = async (e) => {
        e.preventDefault();

        const trimmedEmail = email.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!trimmedEmail) {
            setError("Please enter your email address.");
            return;
        }

        if (!emailPattern.test(trimmedEmail)) {
            setError("Please enter a valid email address.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            await forgotPassword(trimmedEmail);

            setEmail(trimmedEmail);
            setStep(2);
            setSuccess(
                "Registered email verified. Please enter your verification code."
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to verify email. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Verify Code
    const handleCodeSubmit = async (e) => {
        e.preventDefault();

        if (!code.trim()) {
            setError("Please enter the verification code.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            await verifyResetCode(email, code.trim());

            setStep(3);
            setSuccess(
                "Verification successful. Set your new password."
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Invalid verification code. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // Step 3: Reset Password
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (!password || !confirmPassword) {
            setError("Please fill in both password fields.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Password and Confirm Password do not match.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const response = await resetPassword(
                email,
                code.trim(),
                password,
                confirmPassword
            );

            navigate("/login", {
                replace: true,
                state: {
                    resetSuccess:
                        response.message ||
                        "Password reset successfully. Please login with your new password."
                }
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reset password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const goBack = () => {
        setError("");
        setSuccess("");
        setStep((currentStep) => currentStep - 1);
    };

    return (
        <section className="forgot-password-page">

            <div className="forgot-password-card">

                <div className="forgot-password-icon">
                    {step === 1 && <FaEnvelope />}
                    {step === 2 && <FaKey />}
                    {step === 3 && <FaLock />}
                </div>

                <div className="forgot-password-heading">
                    <h1>
                        {step === 1 && "Forgot Password?"}
                        {step === 2 && "Verify Code"}
                        {step === 3 && "Reset Password"}
                    </h1>

                    <p>
                        {step === 1 &&
                            "Enter your registered email address to continue."}

                        {step === 2 &&
                            `Enter the verification code for ${email}.`}

                        {step === 3 &&
                            "Create a new password for your account."}
                    </p>
                </div>

                {/* STEP 1: EMAIL */}
                {step === 1 && (
                    <form onSubmit={handleEmailSubmit}>
                        <div className="forgot-password-field">
                            <label>Email Address</label>

                            <div className="forgot-password-input">
                                <FaEnvelope />

                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        setError("");
                                        setSuccess("");
                                    }}
                                    autoComplete="email"
                                />
                            </div>
                        </div>

                        {error && (
                            <p className="forgot-error" role="alert">
                                {error}
                            </p>
                        )}

                        {success && (
                            <p className="forgot-success" role="status">
                                {success}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="forgot-submit-btn"
                            disabled={loading}
                        >
                            {loading ? "Checking..." : "Send Reset Link"}
                        </button>
                    </form>
                )}

                {/* STEP 2: VERIFICATION CODE */}
                {step === 2 && (
                    <form onSubmit={handleCodeSubmit}>
                        <div className="forgot-password-field">
                            <label>Verification Code</label>

                            <div className="forgot-password-input">
                                <FaKey />

                                <input
                                    type="text"
                                    placeholder="Enter verification code"
                                    value={code}
                                    onChange={(e) => {
                                        setCode(e.target.value);
                                        setError("");
                                        setSuccess("");
                                    }}
                                    autoComplete="off"
                                />
                            </div>
                        </div>

                        {error && (
                            <p className="forgot-error" role="alert">
                                {error}
                            </p>
                        )}

                        {success && (
                            <p className="forgot-success" role="status">
                                {success}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="forgot-submit-btn"
                            disabled={loading}
                        >
                            {loading ? "Verifying..." : "Verify Code"}
                        </button>

                        <button
                            type="button"
                            className="forgot-back-btn"
                            onClick={goBack}
                        >
                            <FaArrowLeft />
                            Change Email
                        </button>
                    </form>
                )}

                {/* STEP 3: NEW PASSWORD */}
                {step === 3 && (
                    <form onSubmit={handlePasswordSubmit}>
                        <div className="forgot-password-field">
                            <label>New Password</label>

                            <div className="forgot-password-input">
                                <FaLock />

                                <input
                                    type="password"
                                    placeholder="Enter new password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setError("");
                                    }}
                                    autoComplete="new-password"
                                />
                            </div>
                        </div>

                        <div className="forgot-password-field">
                            <label>Confirm Password</label>

                            <div className="forgot-password-input">
                                <FaLock />

                                <input
                                    type="password"
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        setError("");
                                    }}
                                    autoComplete="new-password"
                                />
                            </div>
                        </div>

                        {error && (
                            <p className="forgot-error" role="alert">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="forgot-submit-btn"
                            disabled={loading}
                        >
                            {loading ? "Resetting..." : "Reset Password"}
                        </button>

                        <button
                            type="button"
                            className="forgot-back-btn"
                            onClick={goBack}
                        >
                            <FaArrowLeft />
                            Back to Verification
                        </button>
                    </form>
                )}

                {step === 1 && (
                    <Link to="/login" className="back-to-login">
                        <FaArrowLeft />
                        Back to Login
                    </Link>
                )}

            </div>
        </section>
    );
}

export default ForgotPassword;
