
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function GuestRoute() {

    const {
        loading,
        isAuthenticated,
        role
    } = useAuth();

    // Wait for authentication check
    if (loading) {
        return (
            <div className="auth-loading">
                <p>Checking authentication...</p>
            </div>
        );
    }

    // Redirect authenticated users according to their role
    if (isAuthenticated) {

        if (role === "admin") {
            return (
                <Navigate
                    to="/admin/dashboard"
                    replace
                />
            );
        }

        return (
            <Navigate
                to="/"
                replace
            />
        );
    }

    return <Outlet />;
}

export default GuestRoute;
