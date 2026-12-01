
import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";

import {
    FaStar,
    FaTrash,
    FaPen,
    FaEdit,
    FaSave,
    FaTimes,
    FaSpinner,
    FaRedo,
    FaSyncAlt
} from "react-icons/fa";

import {
    getMyReviews,
    updateReview,
    deleteReview
} from "../services/reviewService";

import { getMovieDetails } from "../services/movieService";

import "../assets/styles/Reviews.css";

function Reviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [editText, setEditText] = useState("");
    const [editRating, setEditRating] = useState("");

    const [savingId, setSavingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // Extract API response
    const extractData = (response) => {
        let data = response?.data ?? response;

        if (data?.data !== undefined) {
            data = data.data;
        }

        return data;
    };

    // Extract reviews
    const extractReviews = (response) => {
        const data = extractData(response);

        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.reviews)) return data.reviews;
        if (Array.isArray(data?.items)) return data.items;

        return [];
    };

    // Format review date
    const formatDate = (dateValue) => {
        if (!dateValue) return "Date unavailable";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    // Normalize review status
    const normalizeStatus = (status) => {
        const normalizedStatus = String(status || "pending").toLowerCase();

        if (
            ["pending", "approved", "rejected"].includes(normalizedStatus)
        ) {
            return normalizedStatus;
        }

        return "pending";
    };

    // Fetch movie details from TMDB through backend
    const fetchMovieDetails = async (movieId) => {
        try {
            const response = await getMovieDetails(movieId);
            const data = extractData(response);

            return data?.movie ?? data?.details ?? data;
        } catch (error) {
            console.error(
                `Movie details error for ID ${movieId}:`,
                error
            );

            return null;
        }
    };

    // Normalize review data
    const normalizeReview = (item, movieDetails) => {
        const movie = movieDetails ?? item?.movie ?? {};

        const movieId = Number(
            item?.tmdb_movie_id ??
            item?.movie_id ??
            item?.movie?.tmdb_movie_id ??
            item?.movie?.id
        );

        const posterPath =
            movie?.poster_path ??
            movie?.poster ??
            null;

        return {
            id: item?.id ?? item?.review_id,

            movieId,

            movieTitle:
                movie?.title ??
                movie?.name ??
                item?.movie_title ??
                item?.movie?.title ??
                "Movie Details Unavailable",

            rating: Number(
                item?.rating ??
                item?.user_rating ??
                0
            ),

            title: item?.title ?? "",

            date: formatDate(
                item?.created_at ??
                item?.updated_at ??
                item?.date
            ),

            review:
                item?.review_text ??
                item?.review ??
                item?.content ??
                "",

            // Admin moderation status
            status: normalizeStatus(item?.status),

            poster: posterPath
                ? posterPath.startsWith("http")
                    ? posterPath
                    : `https://image.tmdb.org/t/p/w500${posterPath}`
                : null
        };
    };

    // Load My Reviews and TMDB Movie Details
    const loadReviews = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            setError("");
            setSuccess("");

            // Fetch latest reviews and moderation status
            const response = await getMyReviews();

            const data = extractReviews(response);

            // Fetch movie details for every review
            const formattedReviews = await Promise.all(
                data.map(async (item) => {
                    const movieId = Number(
                        item?.tmdb_movie_id ??
                        item?.movie_id ??
                        item?.movie?.tmdb_movie_id ??
                        item?.movie?.id
                    );

                    if (!Number.isInteger(movieId) || movieId <= 0) {
                        return normalizeReview(item, null);
                    }

                    const movieDetails = await fetchMovieDetails(movieId);

                    return normalizeReview(item, movieDetails);
                })
            );

            setReviews(
                formattedReviews.filter(
                    (review) =>
                        review.id !== undefined &&
                        review.id !== null &&
                        Number.isInteger(review.movieId) &&
                        review.movieId > 0
                )
            );

        } catch (err) {
            console.error("Load reviews error:", err);

            setError(
                err?.response?.data?.message ||
                "Unable to load your reviews. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // Load reviews on page open
    useEffect(() => {
        loadReviews();

        // Refresh latest status when user returns to this tab
        const handleWindowFocus = () => {
            loadReviews(false);
        };

        window.addEventListener("focus", handleWindowFocus);

        return () => {
            window.removeEventListener("focus", handleWindowFocus);
        };
    }, [loadReviews]);

    // Start editing review
    const handleEdit = (review) => {
        setEditingId(review.id);
        setEditTitle(review.title);
        setEditText(review.review);
        setEditRating(String(review.rating));

        setError("");
        setSuccess("");
    };

    // Cancel editing
    const handleCancelEdit = () => {
        setEditingId(null);
        setEditTitle("");
        setEditText("");
        setEditRating("");
    };

    // Update review
    const handleUpdateReview = async (e, reviewId) => {
        e.preventDefault();

        const rating = Number(editRating);

        if (!editText.trim()) {
            setError("Review description is required.");
            return;
        }

        if (editText.trim().length < 20) {
            setError("Review must contain at least 20 characters.");
            return;
        }

        if (
            !Number.isFinite(rating) ||
            rating < 0.5 ||
            rating > 10 ||
            Math.round(rating * 2) !== rating * 2
        ) {
            setError(
                "Rating must be between 0.5 and 10, in steps of 0.5."
            );
            return;
        }

        try {
            setSavingId(reviewId);
            setError("");
            setSuccess("");

            await updateReview(reviewId, {
                title: editTitle.trim(),
                review_text: editText.trim(),
                rating
            });

            setReviews((previousReviews) =>
                previousReviews.map((review) =>
                    String(review.id) === String(reviewId)
                        ? {
                            ...review,
                            title: editTitle.trim(),
                            review: editText.trim(),
                            rating,
                            status: "pending"
                        }
                        : review
                )
            );

            setEditingId(null);
            setEditTitle("");
            setEditText("");
            setEditRating("");

            setSuccess(
                "Your review has been updated successfully and is pending admin approval."
            );

        } catch (err) {
            setError(
                err?.response?.data?.message ||
                "Unable to update your review. Please try again."
            );
        } finally {
            setSavingId(null);
        }
    };

    // Delete review
    const handleDeleteReview = async (reviewId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this review?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(reviewId);
            setError("");
            setSuccess("");

            await deleteReview(reviewId);

            setReviews((previousReviews) =>
                previousReviews.filter(
                    (review) =>
                        String(review.id) !== String(reviewId)
                )
            );

            if (String(editingId) === String(reviewId)) {
                handleCancelEdit();
            }

            setSuccess("Review deleted successfully.");

        } catch (err) {
            setError(
                err?.response?.data?.message ||
                "Unable to delete your review. Please try again."
            );
        } finally {
            setDeletingId(null);
        }
    };

    // Get status label
    const getStatusLabel = (status) => {
        const labels = {
            pending: "Pending",
            approved: "Approved",
            rejected: "Rejected"
        };

        return labels[status] || "Pending";
    };

    // Loading screen
    if (loading) {
        return (
            <section className="reviews-page">
                <div className="container reviews-loading">
                    <FaSpinner className="loading-spinner" />
                    <p>Loading your reviews...</p>
                </div>
            </section>
        );
    }

    return (
        <section className="reviews-page">
            <div className="container">

                {/* Header */}
                <div className="reviews-header">
                    <div>
                        <h1>
                            <FaPen /> My Reviews
                        </h1>

                        <p>
                            Your thoughts and opinions about movies.
                        </p>
                    </div>

                    <div className="reviews-header-actions">
                        <span>{reviews.length} Reviews</span>

                        <button
                            type="button"
                            className="reviews-refresh-btn"
                            onClick={() => loadReviews(false)}
                            disabled={refreshing}
                        >
                            {refreshing ? (
                                <FaSpinner className="loading-spinner" />
                            ) : (
                                <FaSyncAlt />
                            )}
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="reviews-message reviews-error">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => loadReviews()}
                        >
                            <FaRedo /> Retry
                        </button>
                    </div>
                )}

                {/* Success Message */}
                {success && (
                    <div className="reviews-message reviews-success">
                        {success}
                    </div>
                )}

                {/* Reviews List */}
                {reviews.length > 0 ? (

                    <div className="reviews-list">

                        {reviews.map((review) => (

                            <div className="review-card" key={review.id}>

                                {/* Movie Poster */}
                                <Link to={`/movie/${review.movieId}`}>

                                    {review.poster ? (
                                        <img
                                            src={review.poster}
                                            alt={review.movieTitle}
                                        />
                                    ) : (
                                        <div className="review-poster-placeholder">
                                            <FaPen />
                                            <span>No Poster</span>
                                        </div>
                                    )}

                                </Link>

                                {/* Review Content */}
                                <div className="review-content">

                                    <div className="review-top">

                                        <div>
                                            <h3>{review.movieTitle}</h3>
                                            <span>{review.date}</span>
                                        </div>

                                        <div className="review-rating">
                                            <FaStar />
                                            {review.rating.toFixed(1)}/10
                                        </div>

                                    </div>

                                    {/* Admin Review Status */}
                                    <div className="review-status-row">
                                        <span className="review-status-label">
                                            Review Status:
                                        </span>

                                        <span
                                            className={`review-status-badge status-${review.status}`}
                                        >
                                            {getStatusLabel(review.status)}
                                        </span>
                                    </div>

                                    {review.title && (
                                        <h4 className="review-heading">
                                            {review.title}
                                        </h4>
                                    )}

                                    <p className="review-text">
                                        {review.review}
                                    </p>

                                    {/* Edit Form */}
                                    {editingId === review.id && (

                                        <form
                                            className="review-edit-form"
                                            onSubmit={(e) =>
                                                handleUpdateReview(e, review.id)
                                            }
                                        >

                                            <label htmlFor={`review-title-${review.id}`}>
                                                Review Title
                                            </label>

                                            <input
                                                id={`review-title-${review.id}`}
                                                type="text"
                                                value={editTitle}
                                                onChange={(e) =>
                                                    setEditTitle(e.target.value)
                                                }
                                                maxLength="150"
                                                placeholder="Enter review title"
                                            />

                                            <label htmlFor={`review-text-${review.id}`}>
                                                Your Review
                                            </label>

                                            <textarea
                                                id={`review-text-${review.id}`}
                                                value={editText}
                                                onChange={(e) =>
                                                    setEditText(e.target.value)
                                                }
                                                rows="5"
                                                maxLength="5000"
                                            />

                                            <label htmlFor={`review-rating-${review.id}`}>
                                                Your Rating (0.5 - 10)
                                            </label>

                                            <input
                                                id={`review-rating-${review.id}`}
                                                type="number"
                                                min="0.5"
                                                max="10"
                                                step="0.5"
                                                value={editRating}
                                                onChange={(e) =>
                                                    setEditRating(e.target.value)
                                                }
                                            />

                                            <div className="review-edit-actions">

                                                <button
                                                    type="submit"
                                                    className="review-save-btn"
                                                    disabled={savingId === review.id}
                                                >
                                                    {savingId === review.id ? (
                                                        <FaSpinner className="loading-spinner" />
                                                    ) : (
                                                        <FaSave />
                                                    )}
                                                    Save Changes
                                                </button>

                                                <button
                                                    type="button"
                                                    className="review-cancel-btn"
                                                    onClick={handleCancelEdit}
                                                    disabled={savingId === review.id}
                                                >
                                                    <FaTimes />
                                                    Cancel
                                                </button>

                                            </div>

                                        </form>
                                    )}

                                    {/* Actions */}
                                    <div className="review-actions">

                                        <Link to={`/movie/${review.movieId}`}>
                                            View Movie
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => handleEdit(review)}
                                            disabled={
                                                editingId === review.id ||
                                                deletingId === review.id
                                            }
                                        >
                                            <FaEdit />
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDeleteReview(review.id)
                                            }
                                            disabled={deletingId === review.id}
                                        >
                                            {deletingId === review.id ? (
                                                <FaSpinner className="loading-spinner" />
                                            ) : (
                                                <FaTrash />
                                            )}
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                ) : (

                    !error && (
                        <div className="empty-reviews">

                            <FaPen />

                            <h2>No Reviews Yet</h2>

                            <p>
                                You haven't written any movie reviews yet.
                            </p>

                            <Link to="/movies">
                                Explore Movies
                            </Link>
                        </div>
                    )

                )}

            </div>
        </section>
    );
}

export default Reviews;
