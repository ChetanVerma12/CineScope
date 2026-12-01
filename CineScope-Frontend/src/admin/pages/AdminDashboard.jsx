
import { useEffect, useState } from "react";

import {
    FaFilm,
    FaUsers,
    FaStar,
    FaComments,
    FaArrowRight
} from "react-icons/fa";

import { Link } from "react-router-dom";

import { getAdminDashboard } from "../../services/adminService";

import "../../assets/styles/AdminDashboard.css";

function AdminDashboard() {

    const [statistics, setStatistics] = useState(null);
    const [recentUsers, setRecentUsers] = useState([]);
    const [recentReviews, setRecentReviews] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ======================================
    // FETCH ADMIN DASHBOARD DATA
    // ======================================

    useEffect(() => {

        const fetchDashboardData = async () => {

            try {

                setLoading(true);
                setError("");

                const response = await getAdminDashboard();

                if (!response?.status) {
                    throw new Error(
                        response?.message || "Failed to fetch dashboard data."
                    );
                }

                const dashboardData = response.data;

                setStatistics(dashboardData.statistics || {});
                setRecentUsers(dashboardData.recent_users || []);
                setRecentReviews(dashboardData.recent_reviews || []);

            } catch (err) {

                console.error("Dashboard Fetch Error:", err);

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Something went wrong while loading dashboard."
                );

            } finally {

                setLoading(false);

            }

        };

        fetchDashboardData();

    }, []);

    // ======================================
    // STATISTICS CARDS
    // ======================================

    const statisticsCards = statistics ? [

        {
            title: "Movies Interacted With",
            value: statistics.total_movies,
            icon: <FaFilm />,
            color: "red",
            description: "Unique movies rated or reviewed"
        },
        {
            title: "Total Users",
            value: statistics.total_users,
            icon: <FaUsers />,
            color: "blue",
            description: "Registered users"
        },
        {
            title: "Total Ratings",
            value: statistics.total_ratings,
            icon: <FaStar />,
            color: "yellow",
            description: "Ratings submitted"
        },
        {
            title: "Total Reviews",
            value: statistics.total_reviews,
            icon: <FaComments />,
            color: "green",
            description: "Reviews submitted"
        }

    ] : [];

    // ======================================
    // LOADING STATE
    // ======================================

    if (loading) {

        return (
            <div className="admin-dashboard">
                <div className="admin-page-heading">
                    <div>
                        <h1>Dashboard Overview</h1>
                        <p>Loading dashboard data...</p>
                    </div>
                </div>
            </div>
        );

    }

    // ======================================
    // ERROR STATE
    // ======================================

    if (error) {

        return (
            <div className="admin-dashboard">
                <div className="admin-page-heading">
                    <div>
                        <h1>Dashboard Overview</h1>
                        <p>{error}</p>
                    </div>
                </div>
            </div>
        );

    }

    return (

        <div className="admin-dashboard">

            {/* Page Heading */}

            <div className="admin-page-heading">

                <div>
                    <h1>Dashboard Overview</h1>

                    <p>
                        Welcome back! Here's what's happening on CineScope.
                    </p>
                </div>

            </div>

            {/* Statistics Cards */}

            <div className="admin-stats-grid">

                {statisticsCards.map((item) => (

                    <div
                        className="admin-stat-card"
                        key={item.title}
                    >

                        <div className={`stat-icon ${item.color}`}>
                            {item.icon}
                        </div>

                        <div className="stat-info">

                            <p>{item.title}</p>

                            <h2>
                                {Number(item.value || 0).toLocaleString("en-IN")}
                            </h2>

                            <span>{item.description}</span>

                        </div>

                    </div>

                ))}

            </div>

            {/* Recent Users */}

            <div className="admin-section">

                <div className="admin-section-header">

                    <h2>
                        <FaUsers /> Recent Users
                    </h2>

                    <Link to="/admin/users">
                        View All <FaArrowRight />
                    </Link>

                </div>

                <div className="admin-table-wrapper">

                    <table className="admin-table">

                        <thead>

                            <tr>
                                <th>Sr. No.</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Status</th>
                            </tr>

                        </thead>

                        <tbody>

                            {recentUsers.length > 0 ? (

                                recentUsers.map((user, index) => (

                                    <tr key={user.id}>

                                        <td>{index + 1}</td>

                                        <td>{user.name}</td>

                                        <td>{user.email}</td>

                                        <td>

                                            <span
                                                className={`user-status ${
                                                    (user.status || "").toLowerCase()
                                                }`}
                                            >
                                                {user.status}
                                            </span>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td colSpan="4">
                                        No users found.
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Recent Reviews */}

            <div className="admin-section">

                <div className="admin-section-header">

                    <h2>
                        <FaComments /> Recent Reviews
                    </h2>

                    <Link to="/admin/reviews">
                        View All <FaArrowRight />
                    </Link>

                </div>

                <div className="admin-reviews-list">

                    {recentReviews.length > 0 ? (

                        recentReviews.map((review) => (

                            <div
                                className="admin-review-card"
                                key={review.id}
                            >

                                <div className="admin-review-top">

                                    <div>

                                        <h3>{review.title}</h3>

                                        <span>
                                            By {review.user_name || "Unknown User"}
                                            {" "}• Movie ID: {review.tmdb_movie_id}
                                        </span>

                                    </div>

                                    <div className="admin-review-rating">

                                        <FaStar />

                                        {Number(review.rating).toFixed(1)}/10

                                    </div>

                                </div>

                                <p>{review.review}</p>

                            </div>

                        ))

                    ) : (

                        <p>No reviews found.</p>

                    )}

                </div>

            </div>

        </div>

    );

}

export default AdminDashboard;
