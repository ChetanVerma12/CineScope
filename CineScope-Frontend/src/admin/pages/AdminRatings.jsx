
import { useEffect, useState } from "react";

import {
    FaSearch,
    FaStar
} from "react-icons/fa";

import { getAdminRatings } from "../../services/adminService";

import "../../assets/styles/AdminRatings.css";

function AdminRatings() {

    const [ratings, setRatings] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    const [statistics, setStatistics] = useState({
        total_ratings: 0,
        average_rating: 0,
        highest_rating: 0
    });

    const [pagination, setPagination] = useState({
        current_page: 1,
        per_page: 10,
        total: 0,
        total_pages: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch Ratings
    const fetchRatings = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await getAdminRatings(
                pagination.current_page,
                searchTerm
            );

            if (response?.status) {

                const data = response.data;

                setRatings(data?.ratings || []);

                setStatistics(
                    data?.statistics || {
                        total_ratings: 0,
                        average_rating: 0,
                        highest_rating: 0
                    }
                );

                setPagination(previous => ({
                    ...previous,
                    ...(data?.pagination || {})
                }));

            } else {

                setError(
                    response?.message || "Unable to fetch ratings."
                );

            }

        } catch (err) {

            console.error("Ratings Fetch Error:", err);

            setError(
                err.response?.data?.message ||
                "Something went wrong while fetching ratings."
            );

        } finally {

            setLoading(false);

        }
    };

    // Load Ratings
    useEffect(() => {

        fetchRatings();

    }, [pagination.current_page, searchTerm]);

    // Search Handler
    const handleSearch = (e) => {

        setSearchTerm(e.target.value);

        setPagination(previous => ({
            ...previous,
            current_page: 1
        }));

    };

    // Pagination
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

    // Format Date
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

    return (

        <div className="admin-ratings-page">

            {/* Heading */}

            <div className="admin-ratings-heading">

                <div>
                    <h1>Ratings Management</h1>
                    <p>
                        Monitor movie ratings submitted by users.
                    </p>
                </div>

                <div className="admin-rating-summary">

                    <FaStar />

                    <div>
                        <strong>
                            {Number(
                                statistics.average_rating || 0
                            ).toFixed(1)}/10
                        </strong>

                        <span>Average User Rating</span>
                    </div>

                </div>

            </div>

            {/* Summary Cards */}

            <div className="admin-rating-stats">

                <div className="admin-rating-stat">

                    <span>Total Ratings</span>

                    <h2>
                        {statistics.total_ratings}
                    </h2>

                </div>

                <div className="admin-rating-stat">

                    <span>Average Rating</span>

                    <h2>
                        {Number(
                            statistics.average_rating || 0
                        ).toFixed(1)}/10
                    </h2>

                </div>

                <div className="admin-rating-stat">

                    <span>Highest Rating</span>

                    <h2>
                        {Number(
                            statistics.highest_rating || 0
                        ).toFixed(1)}/10
                    </h2>

                </div>

            </div>

            {/* Search */}

            <div className="admin-rating-search">

                <FaSearch />

                <input
                    type="text"
                    placeholder="Search by username, email or movie ID..."
                    value={searchTerm}
                    onChange={handleSearch}
                />

            </div>

            {/* Ratings Table */}

            <div className="admin-ratings-table-container">

                <table className="admin-ratings-table">

                    <thead>

                        <tr>
                            <th>ID</th>
                            <th>User</th>
                            <th>Email</th>
                            <th>TMDB Movie ID</th>
                            <th>User Rating</th>
                            <th>Date</th>
                        </tr>

                    </thead>

                    <tbody>

                        {loading ? (

                            <tr>
                                <td colSpan="6" className="admin-rating-empty">
                                    Loading ratings...
                                </td>
                            </tr>

                        ) : error ? (

                            <tr>
                                <td colSpan="6" className="admin-rating-empty">
                                    {error}
                                </td>
                            </tr>

                        ) : ratings.length > 0 ? (

                            ratings.map((item) => (

                                <tr key={item.id}>

                                    <td>
                                        #{item.id}
                                    </td>

                                    <td>
                                        {item.user_name || "Unknown User"}
                                    </td>

                                    <td>
                                        {item.user_email || "N/A"}
                                    </td>

                                    <td className="admin-rated-movie">
                                        {item.tmdb_movie_id}
                                    </td>

                                    <td>

                                        <span className="user-rating">

                                            <FaStar />

                                            {Number(
                                                item.rating
                                            ).toFixed(1)}/10

                                        </span>

                                    </td>

                                    <td>
                                        {formatDate(item.created_at)}
                                    </td>

                                </tr>

                            ))

                        ) : (

                            <tr>
                                <td
                                    colSpan="6"
                                    className="admin-rating-empty"
                                >
                                    No ratings found.
                                </td>
                            </tr>

                        )}

                    </tbody>

                </table>

            </div>

            {/* Result Information */}

            <div className="admin-rating-result">

                Showing {ratings.length} of {pagination.total} ratings

            </div>

            {/* Pagination */}

            {!loading && pagination.total_pages > 1 && (

                <div className="admin-rating-pagination">

                    <button
                        onClick={() =>
                            handlePageChange(
                                pagination.current_page - 1
                            )
                        }
                        disabled={pagination.current_page === 1}
                    >
                        Previous
                    </button>

                    <span>
                        Page {pagination.current_page} of{" "}
                        {pagination.total_pages}
                    </span>

                    <button
                        onClick={() =>
                            handlePageChange(
                                pagination.current_page + 1
                            )
                        }
                        disabled={
                            pagination.current_page ===
                            pagination.total_pages
                        }
                    >
                        Next
                    </button>

                </div>

            )}

        </div>

    );

}

export default AdminRatings;
