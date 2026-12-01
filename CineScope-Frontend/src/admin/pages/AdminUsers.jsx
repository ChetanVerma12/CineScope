
import { useEffect, useState } from "react";

import {
    FaSearch,
    FaUsers,
    FaBan,
    FaCheckCircle
} from "react-icons/fa";

import {
    getAllUsers,
    updateUserStatus
} from "../../services/adminService";

import "../../assets/styles/AdminUsers.css";

function AdminUsers() {

    const [users, setUsers] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [currentPage, setCurrentPage] = useState(1);
    const [pagination, setPagination] = useState({
        current_page: 1,
        total_pages: 1,
        total: 0,
        per_page: 10
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingUserId, setUpdatingUserId] = useState(null);

    /*
    |--------------------------------------------------------------------------
    | FETCH USERS
    |--------------------------------------------------------------------------
    */

    const fetchUsers = async (page = currentPage, search = searchTerm) => {

        try {
            setLoading(true);
            setError("");

            const response = await getAllUsers(page, search);

            if (!response?.status) {
                throw new Error(
                    response?.message || "Unable to fetch users."
                );
            }

            const userData = response?.data?.users || [];
            const paginationData = response?.data?.pagination || {};

            setUsers(userData);

            setPagination({
                current_page: Number(paginationData.current_page) || 1,
                total_pages: Number(paginationData.total_pages) || 1,
                total: Number(paginationData.total) || 0,
                per_page: Number(paginationData.per_page) || 10
            });

        } catch (err) {

            console.error("Fetch Users Error:", err);

            setUsers([]);
            setPagination({
                current_page: 1,
                total_pages: 1,
                total: 0,
                per_page: 10
            });

            setError(
                err.response?.data?.message ||
                err.message ||
                "Something went wrong while fetching users."
            );

        } finally {
            setLoading(false);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | INITIAL LOAD AND SEARCH
    |--------------------------------------------------------------------------
    */

    useEffect(() => {

        const timer = setTimeout(() => {
            fetchUsers(currentPage, searchTerm);
        }, 300);

        return () => clearTimeout(timer);

    }, [currentPage, searchTerm]);

    /*
    |--------------------------------------------------------------------------
    | SEARCH HANDLER
    |--------------------------------------------------------------------------
    */

    const handleSearch = (value) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    /*
    |--------------------------------------------------------------------------
    | STATUS FILTER
    |--------------------------------------------------------------------------
    */

    const filteredUsers = users.filter((user) => {

        if (statusFilter === "All") {
            return true;
        }

        return user.status?.toLowerCase() === statusFilter.toLowerCase();

    });

    /*
    |--------------------------------------------------------------------------
    | TOGGLE USER STATUS
    |--------------------------------------------------------------------------
    */

    const toggleStatus = async (user) => {

        const newStatus =
            user.status === "active" ? "blocked" : "active";

        const confirmation = window.confirm(
            `Are you sure you want to ${newStatus} this user?`
        );

        if (!confirmation) {
            return;
        }

        try {

            setUpdatingUserId(user.id);
            setError("");

            const response = await updateUserStatus(
                user.id,
                newStatus
            );

            if (!response?.status) {
                throw new Error(
                    response?.message || "Unable to update user status."
                );
            }

            await fetchUsers(currentPage, searchTerm);

        } catch (err) {

            console.error("Update User Status Error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to update user status."
            );

        } finally {
            setUpdatingUserId(null);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | PAGINATION
    |--------------------------------------------------------------------------
    */

    const handlePageChange = (page) => {

        if (
            page < 1 ||
            page > pagination.total_pages ||
            page === currentPage
        ) {
            return;
        }

        setCurrentPage(page);
    };

    /*
    |--------------------------------------------------------------------------
    | FORMAT DATE
    |--------------------------------------------------------------------------
    */

    const formatDate = (date) => {

        if (!date) {
            return "N/A";
        }

        const parsedDate = new Date(date.replace(" ", "T"));

        if (isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    /*
    |--------------------------------------------------------------------------
    | RENDER
    |--------------------------------------------------------------------------
    */

    return (

        <div className="admin-users-page">

            <div className="admin-page-header">

                <div>
                    <h1>Users Management</h1>

                    <p>
                        Manage registered users and their account status.
                    </p>
                </div>

                <div className="admin-total-users">
                    <FaUsers />
                    <span>{pagination.total} Total Users</span>
                </div>

            </div>


            {/* SEARCH AND FILTER */}

            <div className="admin-users-toolbar">

                <div className="admin-users-search">

                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => handleSearch(e.target.value)}
                    />

                </div>

                <div className="admin-users-filter">

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Users</option>
                        <option value="active">Active</option>
                        <option value="blocked">Blocked</option>
                    </select>

                </div>

            </div>


            {/* ERROR MESSAGE */}

            {error && (
                <div className="admin-error-message">
                    {error}
                </div>
            )}


            {/* USERS TABLE */}

            <div className="admin-users-table-wrapper">

                <table className="admin-users-table">

                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>User Name</th>
                            <th>Email</th>
                            <th>Joined Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {loading ? (

                            <tr>
                                <td colSpan="6" className="admin-table-message">
                                    Loading users...
                                </td>
                            </tr>

                        ) : filteredUsers.length === 0 ? (

                            <tr>
                                <td colSpan="6" className="admin-table-message">
                                    No users found.
                                </td>
                            </tr>

                        ) : (

                            filteredUsers.map((user) => (

                                <tr key={user.id}>

                                    <td>{user.id}</td>

                                    <td>{user.name}</td>

                                    <td>{user.email}</td>

                                    <td>{formatDate(user.created_at)}</td>

                                    <td>
                                        <span
                                            className={`admin-user-status ${
                                                user.status?.toLowerCase()
                                            }`}
                                        >
                                            {user.status?.toLowerCase() === "active"
                                                ? "Active"
                                                : "Blocked"}
                                        </span>
                                    </td>

                                    <td>

                                        <div className="admin-user-actions">

                                            <button
                                                type="button"
                                                className="admin-status-btn"
                                                title={
                                                    user.status === "active"
                                                        ? "Block User"
                                                        : "Activate User"
                                                }
                                                disabled={updatingUserId === user.id}
                                                onClick={() => toggleStatus(user)}
                                            >

                                                {updatingUserId === user.id
                                                    ? "..."
                                                    : user.status === "active"
                                                        ? <FaBan />
                                                        : <FaCheckCircle />
                                                }

                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>


            {/* PAGINATION */}

            <div className="admin-users-footer">

                <p>
                    Showing {filteredUsers.length} of {pagination.total} users
                </p>

                <div className="admin-pagination">

                    <button
                        type="button"
                        disabled={currentPage <= 1 || loading}
                        onClick={() => handlePageChange(currentPage - 1)}
                    >
                        Previous
                    </button>

                    <span>
                        Page {pagination.current_page} of {pagination.total_pages}
                    </span>

                    <button
                        type="button"
                        disabled={
                            currentPage >= pagination.total_pages || loading
                        }
                        onClick={() => handlePageChange(currentPage + 1)}
                    >
                        Next
                    </button>

                </div>

            </div>

        </div>

    );
}

export default AdminUsers;
