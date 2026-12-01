
import api, {
    setAccessToken,
    clearAccessToken
} from "./api";

// 1. User Registration
export const registerUser = async (userData) => {
    try {
        clearAccessToken();

        const response = await api.post("/auth/register", userData);
        const result = response.data;

        if (result.status && result.data?.access_token) {
            setAccessToken(result.data.access_token);
        }

        return result;

    } catch (error) {
        console.error("Registration Error:", error);
        throw error;
    }
};


// 2. User Login
export const loginUser = async (credentials) => {
    try {
        clearAccessToken();

        const response = await api.post("/auth/login", credentials);
        const result = response.data;

        if (result.status && result.data?.access_token) {
            setAccessToken(result.data.access_token);
        }

        return result;

    } catch (error) {
        console.error("User Login Error:", error);
        throw error;
    }
};


// 3. Admin Login
export const loginAdmin = async (credentials) => {
    try {
        clearAccessToken();

        const response = await api.post("/admin/login", credentials);
        const result = response.data;

        if (result.status && result.data?.access_token) {
            setAccessToken(result.data.access_token);
        }

        return result;

    } catch (error) {
        console.error("Admin Login Error:", error);
        throw error;
    }
};


// 4. User Logout
export const logoutUser = async () => {
    try {
        const response = await api.post("/auth/logout");
        return response.data;

    } catch (error) {
        console.error("User Logout Error:", error);
        throw error;

    } finally {
        clearAccessToken();
    }
};


// 5. Admin Logout
export const logoutAdmin = async () => {
    clearAccessToken();
};


// 6. Forgot Password - Verify Registered Email
export const forgotPassword = async (email) => {
    try {
        const response = await api.post("/auth/forgot-password", {
            email
        });

        return response.data;

    } catch (error) {
        console.error("Forgot Password Error:", error);
        throw error;
    }
};


// 7. Verify Password Reset Code
export const verifyResetCode = async (email, code) => {
    try {
        const response = await api.post("/auth/verify-reset-code", {
            email,
            code
        });

        return response.data;

    } catch (error) {
        console.error("Reset Code Verification Error:", error);
        throw error;
    }
};


// 8. Reset Password
export const resetPassword = async (
    email,
    code,
    password,
    confirmPassword
) => {
    try {
        const response = await api.post("/auth/reset-password", {
            email,
            code,
            password,
            confirm_password: confirmPassword
        });

        return response.data;

    } catch (error) {
        console.error("Reset Password Error:", error);
        throw error;
    }
};
