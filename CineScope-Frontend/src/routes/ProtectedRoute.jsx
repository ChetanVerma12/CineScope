
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles, children }) {

    const {
        user,
        role,
        loading,
        isAuthenticated
    } = useAuth();

    const location = useLocation();

    // Wait for authentication check
    if (loading) {
        return (
            <div className="auth-loading">
                <p>Checking authentication...</p>
            </div>
        );
    }

    // Redirect guest users to login
    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    // Role authorization
    if (
        allowedRoles &&
        !allowedRoles.includes(
            (role || user?.role || "").toLowerCase()
        )
    ) {
        return <Navigate to="/" replace />;
    }

    return children ? children : <Outlet />;
}

export default ProtectedRoute;
