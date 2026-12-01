
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback
} from "react";

import {
    loginUser as loginAPI,
    loginAdmin as adminLoginAPI,
    registerUser as registerAPI,
    logoutUser as logoutAPI,
    logoutAdmin as adminLogoutAPI
} from "../services/authService";

import { getUserProfile } from "../services/userService";
import api, { clearAccessToken } from "../services/api";

const AuthContext = createContext(null);

const ROLE_KEY = "cinescope_user_role";

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [role, setRole] = useState(
        () => sessionStorage.getItem(ROLE_KEY) || null
    );

    const [loading, setLoading] = useState(true);

    // Extract User or Admin from API response
    const extractAccount = (response, accountRole) => {

        // Supports both Axios response and direct API response
        const responseData =
            response?.data?.data ??
            response?.data ??
            response;

        if (accountRole === "admin") {
            return responseData?.admin ?? null;
        }

        return responseData?.user ??
               response?.user ??
               null;
    };

    // Save authenticated account and role
    const saveSession = (account, accountRole) => {

        setUser(account);
        setRole(accountRole);

        sessionStorage.setItem(ROLE_KEY, accountRole);
    };

    // Clear authentication session
    const clearSession = () => {

        setUser(null);
        setRole(null);

        sessionStorage.removeItem(ROLE_KEY);
        clearAccessToken();
    };

    // Restore User or Admin session
    const refreshUser = useCallback(async () => {

        const savedRole = sessionStorage.getItem(ROLE_KEY);

        if (!savedRole) {
            clearSession();
            setLoading(false);
            return null;
        }

        try {

            let response;

            if (savedRole === "admin") {

                // Admin profile verification
                response = await api.get("/admin/me");

            } else if (savedRole === "user") {

                // User profile verification
                response = await getUserProfile();

            } else {

                clearSession();
                return null;
            }

            const account = extractAccount(response, savedRole);

            if (!response?.status || !account) {
                clearSession();
                return null;
            }

            saveSession(account, savedRole);

            return account;

        } catch (error) {

            clearSession();
            return null;

        } finally {
            setLoading(false);
        }

    }, []);

    // Initial authentication check
    useEffect(() => {
        refreshUser();
    }, [refreshUser]);

    // User Login
    const login = async (credentials) => {

        const response = await loginAPI(credentials);

        if (!response?.status) {
            throw new Error(
                response?.message || "User login failed."
            );
        }

        const account = extractAccount(response, "user");

        if (!account) {
            clearSession();

            throw new Error(
                "User information was not received."
            );
        }

        saveSession(account, "user");

        return response;
    };

    // Admin Login
    const loginAsAdmin = async (credentials) => {

        const response = await adminLoginAPI(credentials);

        if (!response?.status) {
            throw new Error(
                response?.message || "Admin login failed."
            );
        }

        const account = extractAccount(response, "admin");

        if (!account) {
            clearSession();

            throw new Error(
                "Admin information was not received."
            );
        }

        saveSession(account, "admin");

        return response;
    };

    // User Registration
    const register = async (userData) => {

        const response = await registerAPI(userData);

        if (!response?.status) {
            throw new Error(
                response?.message || "Registration failed."
            );
        }

        const registeredUser = extractAccount(response, "user");

        if (registeredUser) {
            saveSession(registeredUser, "user");
        }

        return response;
    };

    // Logout
    const logout = async () => {

        try {

            if (role === "admin") {
                await adminLogoutAPI();
            } else if (role === "user") {
                await logoutAPI();
            }

        } finally {
            clearSession();
        }
    };

    const value = {
        user,
        role,
        loading,

        isAuthenticated: Boolean(user),
        isAdmin: role === "admin",
        isUser: role === "user",

        login,
        loginAsAdmin,
        register,
        logout,
        refreshUser
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}


// Custom Hook
export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}
