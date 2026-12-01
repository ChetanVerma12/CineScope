
import axios from "axios";

// Restore token after page refresh
let accessToken = sessionStorage.getItem("cinescope_access_token") || null;

// Save JWT token
export const setAccessToken = (token) => {
    accessToken = token || null;

    if (accessToken) {
        sessionStorage.setItem("cinescope_access_token", accessToken);
    } else {
        sessionStorage.removeItem("cinescope_access_token");
    }
};

// Get current JWT token
export const getAccessToken = () => {
    return accessToken;
};

// Clear JWT token
export const clearAccessToken = () => {
    accessToken = null;
    sessionStorage.removeItem("cinescope_access_token");
};

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        Accept: "application/json"
    },
    timeout: 20000
});

// Automatically attach JWT token
api.interceptors.request.use(
    (config) => {
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
