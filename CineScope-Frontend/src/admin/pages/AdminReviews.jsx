
import { useEffect, useState } from "react";

import {
    FaSearch,
    FaStar,
    FaCheck,
    FaTimes,
    FaTrash
} from "react-icons/fa";

import {
    getAdminReviews,
    updateReviewStatus,
    deleteAdminReview
} from "../../services/adminService";

import "../../assets/styles/AdminReviews.css";

function AdminReviews() {

    const [reviews, setReviews] = useState([]);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [pagination, setPagination] = useState({
        current_page: 1,
        per_page: 10,
        total: 0,
        total_pages: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(null);

    // ======================================
    // FETCH REVIEWS
    // ======================================

    const fetchReviews = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await getAdminReviews(
                pagination.current_page,
                search,
                statusFilter
            );

            if (response?.status) {

                const data = response.data;

                setReviews(data?.reviews || []);

                setPagination(previous => ({
                    ...previous,
                    ...(data?.pagination || {})
                }));

            } else {

                setError(
                    response?.message || "Unable to fetch reviews."
                );

            }

        } catch (err) {

            console.error("Fetch Reviews Error:", err);

            setError(
                err.response?.data?.message ||
                "Something went wrong while fetching reviews."
            );

        } finally {

            setLoading(false);

        }

    };

    // ======================================
    // LOAD REVIEWS
    // ======================================

    useEffect(() => {

        fetchReviews();

    }, [
        pagination.current_page,
        search,
        statusFilter
    ]);

    // ======================================
    // SEARCH HANDLER
    // ======================================

    const handleSearch = (e) => {

        setSearch(e.target.value);

        setPagination(previous => ({
            ...previous,
            current_page: 1
        }));

    };

    // ======================================
    // STATUS FILTER
    // ======================================

    const handleStatusFilter = (e) => {

        setStatusFilter(e.target.value);

        setPagination(previous => ({
            ...previous,
            current_page: 1
        }));

    };

    // ======================================
    // APPROVE / REJECT REVIEW
    // ======================================

    const handleStatusUpdate = async (reviewId, newStatus) => {

        const action = newStatus === "approved"
            ? "approve"
            : "reject";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this review?`
        );

        if (!confirmed) return;

        try {

            setActionLoading(reviewId);

            await updateReviewStatus(reviewId, newStatus);

            await fetchReviews();

        } catch (err) {

            console.error("Review Status Error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to update review status."
            );

        } finally {

            setActionLoading(null);

        }

    };

    // ======================================
    // DELETE REVIEW
    // ======================================

    const handleDeleteReview = async (reviewId) => {

        const confirmed = window.confirm(
            "Are you sure you want to permanently delete this review?"
        );

        if (!confirmed) return;

        try {

            setActionLoading(reviewId);

            await deleteAdminReview(reviewId);

            if (
                reviews.length === 1 &&
                pagination.current_page > 1
            ) {

                setPagination(previous => ({
                    ...previous,
                    current_page: previous.current_page - 1
                }));

            } else {

                await fetchReviews();

            }

        } catch (err) {

            console.error("Delete Review Error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to delete review."
            );

        } finally {

            setActionLoading(null);

        }

    };

    // ======================================
    // CURRENT PAGE STATISTICS
    // ======================================

    const approvedCount = reviews.filter(
        item => item.status?.toLowerCase() === "approved"
    ).length;

    const pendingCount = reviews.filter(
        item => item.status?.toLowerCase() === "pending"
    ).length;

    const rejectedCount = reviews.filter(
        item => item.status?.toLowerCase() === "rejected"
    ).length;

    // ======================================
    // FORMAT STATUS
    // ======================================

    const formatStatus = (status) => {

        if (!status) return "Unknown";

        return status.charAt(0).toUpperCase() +
            status.slice(1).toLowerCase();

    };

    // ======================================
    // FORMAT DATE
    // ======================================

    const formatDate = (date) => {

        if (!date) return "N/A";

        const parsedDate = new Date(
            date.replace(" ", "T")
        );

        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    };

    // ======================================
    // PAGINATION
    // ======================================

    const handlePageChange = (page) => {

        if (
            page >= 1 &&
            page <= pagination.total_pages
        ) {

            setPagination(previous => ({
                ...previous,
                current_page: page
            }));

        }

    };

    // ======================================
    // UI
    // ======================================

    return (

        <div className="admin-reviews">

            {/* Heading */}

            <div className="admin-reviews-header">

                <div>
                    <h1>Reviews Management</h1>

                    <p>
                        Manage and moderate user movie reviews.
                    </p>
                </div>

            </div>

            {/* Statistics */}

            <div className="review-stats">

                <div className="review-stat-card">

                    <span>Total Reviews</span>

                    <h2>{pagination.total}</h2>

                </div>

                <div className="review-stat-card approved-stat">

                    <span>Approved (Current Page)</span>

                    <h2>{approvedCount}</h2>

                </div>

                <div className="review-stat-card pending-stat">

                    <span>Pending (Current Page)</span>

                    <h2>{pendingCount}</h2>

                </div>

                <div className="review-stat-card rejected-stat">

                    <span>Rejected (Current Page)</span>

                    <h2>{rejectedCount}</h2>

                </div>

            </div>

            {/* Table Container */}

            <div className="reviews-table-container">

                {/* Search and Filter */}

                <div className="reviews-toolbar">

                    <div className="review-search-box">

                        <FaSearch />

                        <input
                            type="text"
                            placeholder="Search username, email, movie ID or review..."
                            value={search}
                            onChange={handleSearch}
                        />

                    </div>

                    <select
                        value={statusFilter}
                        onChange={handleStatusFilter}
                    >

                        <option value="All">All Status</option>
                        <option value="approved">Approved</option>
                        <option value="pending">Pending</option>
                        <option value="rejected">Rejected</option>

                    </select>

                </div>

                {/* Reviews Table */}

                <div className="reviews-table-wrapper">

                    <table className="admin-reviews-table">

                        <thead>

                            <tr>
                                <th>ID</th>
                                <th>User</th>
                                <th>Movie ID</th>
                                <th>Title</th>
                                <th>Rating</th>
                                <th>Review</th>
                                <th>Spoiler</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>

                        </thead>

                        <tbody>

                            {loading ? (

                                <tr>
                                    <td colSpan="10" className="no-reviews">
                                        Loading reviews...
                                    </td>
                                </tr>

                            ) : error ? (

                                <tr>
                                    <td colSpan="10" className="no-reviews">
                                        {error}
                                    </td>
                                </tr>

                            ) : reviews.length > 0 ? (

                                reviews.map(review => {

                                    const status =
                                        review.status?.toLowerCase();

                                    const isProcessing =
                                        actionLoading === review.id;

                                    return (

                                        <tr key={review.id}>

                                            <td>
                                                #{review.id}
                                            </td>

                                            <td>

                                                <div className="review-user-info">

                                                    <strong>
                                                        {review.user_name || "Unknown"}
                                                    </strong>

                                                    <small>
                                                        {review.user_email || "N/A"}
                                                    </small>

                                                </div>

                                            </td>

                                            <td>
                                                {review.tmdb_movie_id}
                                            </td>

                                            <td>
                                                {review.title || "Untitled"}
                                            </td>

                                            <td>

                                                <span className="review-rating">

                                                    <FaStar />

                                                    {Number(
                                                        review.rating || 0
                                                    ).toFixed(1)}/10

                                                </span>

                                            </td>

                                            <td className="review-text">
                                                {review.review}
                                            </td>

                                            <td>
                                                {review.contains_spoiler === "1"
                                                    ? "Yes"
                                                    : "No"}
                                            </td>

                                            <td>
                                                {formatDate(review.created_at)}
                                            </td>

                                            <td>

                                                <span
                                                    className={`review-status ${status}`}
                                                >
                                                    {formatStatus(status)}
                                                </span>

                                            </td>

                                            {/* Admin Actions */}

                                            <td>

                                                <div className="review-actions">

                                                    {status !== "approved" && (

                                                        <button
                                                            className="approve-btn"
                                                            disabled={isProcessing}
                                                            onClick={() =>
                                                                handleStatusUpdate(
                                                                    review.id,
                                                                    "approved"
                                                                )
                                                            }
                                                            title="Approve Review"
                                                        >

                                                            <FaCheck />
                                                            Approve

                                                        </button>

                                                    )}

                                                    {status !== "rejected" && (

                                                        <button
                                                            className="reject-btn"
                                                            disabled={isProcessing}
                                                            onClick={() =>
                                                                handleStatusUpdate(
                                                                    review.id,
                                                                    "rejected"
                                                                )
                                                            }
                                                            title="Reject Review"
                                                        >

                                                            <FaTimes />
                                                            Reject

                                                        </button>

                                                    )}

                                                    <button
                                                        className="delete-review-btn"
                                                        disabled={isProcessing}
                                                        onClick={() =>
                                                            handleDeleteReview(review.id)
                                                        }
                                                        title="Delete Review"
                                                    >

                                                        <FaTrash />
                                                        Delete

                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    );

                                })

                            ) : (

                                <tr>
                                    <td colSpan="10" className="no-reviews">
                                        No reviews found.
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Result Information */}

            <p className="review-result-info">
                Showing {reviews.length} of {pagination.total} reviews
            </p>

            {/* Pagination */}

            {!loading && pagination.total_pages > 1 && (

                <div className="review-pagination">

                    <button
                        disabled={pagination.current_page === 1}
                        onClick={() =>
                            handlePageChange(
                                pagination.current_page - 1
                            )
                        }
                    >
                        Previous
                    </button>

                    <span>
                        Page {pagination.current_page} of{" "}
                        {pagination.total_pages}
                    </span>

                    <button
                        disabled={
                            pagination.current_page ===
                            pagination.total_pages
                        }
                        onClick={() =>
                            handlePageChange(
                                pagination.current_page + 1
                            )
                        }
                    >
                        Next
                    </button>

                </div>

            )}

        </div>

    );

}

export default AdminReviews;
