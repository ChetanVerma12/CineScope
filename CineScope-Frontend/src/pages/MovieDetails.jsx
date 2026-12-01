
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

import {
    FaStar,
    FaHeart,
    FaBookmark,
    FaCalendarAlt,
    FaClock,
    FaPlay,
    FaPen,
    FaSpinner
} from "react-icons/fa";

import { getMovieDetails } from "../services/movieService";
import { getMovieVideos } from "../services/movieVideoService";
import { getSimilarMovies } from "../services/similarMovieService";

import {
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    getFavourites,
    addToFavourites,
    removeFromFavourites,
    getUserRatings,
    submitMovieRating,
    deleteMovieRating
} from "../services/userService";

import {
    getMovieReviews,
    createReview
} from "../services/reviewService";

import { useAuth } from "../context/AuthContext";

import "../assets/styles/MovieDetails.css";

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/";

function extractData(response) {
    return response?.data?.data ?? response?.data ?? response;
}

function extractItems(response) {
    const data = extractData(response);

    if (Array.isArray(data)) return data;

    return (
        data?.items ??
        data?.watchlist ??
        data?.favourites ??
        data?.ratings ??
        data?.reviews ??
        data?.results ??
        []
    );
}

function getImage(path, size = "w500") {
    if (!path) return null;
    if (path.startsWith("http")) return path;

    return `${IMAGE_BASE_URL}${size}${path}`;
}

function formatRuntime(minutes) {
    if (!minutes) return "Not available";

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (!hours) return `${remainingMinutes} minutes`;

    return `${hours}h ${remainingMinutes}m`;
}

function formatDate(dateValue) {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function MovieDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const movieId = Number(id);

    const [movie, setMovie] = useState(null);

    const [detailsLoading, setDetailsLoading] = useState(true);
    const [detailsError, setDetailsError] = useState("");

    const [trailer, setTrailer] = useState(null);
    const [trailerLoading, setTrailerLoading] = useState(true);

    const [similarMovies, setSimilarMovies] = useState([]);
    const [similarLoading, setSimilarLoading] = useState(true);

    const [isWatchlisted, setIsWatchlisted] = useState(false);
    const [isFavourite, setIsFavourite] = useState(false);

    const [watchlistLoading, setWatchlistLoading] = useState(false);
    const [favouriteLoading, setFavouriteLoading] = useState(false);
    const [statusLoading, setStatusLoading] = useState(false);

    const [userRating, setUserRating] = useState(null);
    const [selectedRating, setSelectedRating] = useState("");
    const [ratingLoading, setRatingLoading] = useState(false);
    const [ratingSaving, setRatingSaving] = useState(false);
    const [ratingError, setRatingError] = useState("");
    const [ratingMessage, setRatingMessage] = useState("");

    const [actionError, setActionError] = useState("");

    // Review states
    const [reviews, setReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [reviewsError, setReviewsError] = useState("");

    const [reviewTitle, setReviewTitle] = useState("");
    const [reviewText, setReviewText] = useState("");
    const [reviewRating, setReviewRating] = useState("");

    const [reviewSubmitting, setReviewSubmitting] = useState(false);
    const [reviewError, setReviewError] = useState("");
    const [reviewMessage, setReviewMessage] = useState("");

    // Fetch Movie Details
    useEffect(() => {
        let cancelled = false;

        const fetchMovieDetails = async () => {
            if (!Number.isInteger(movieId) || movieId <= 0) {
                setDetailsError("Invalid movie ID.");
                setDetailsLoading(false);
                return;
            }

            try {
                setDetailsLoading(true);
                setDetailsError("");
                setMovie(null);

                const response = await getMovieDetails(movieId);

                if (cancelled) return;

                const data = extractData(response);
                const details = data?.movie ?? data?.details ?? data;
                const credits = data?.credits ?? details?.credits ?? {};

                if (!details?.id && !details?.tmdb_movie_id) {
                    throw new Error("Movie details were not found.");
                }

                const director = credits?.crew?.find(
                    (person) => person.job === "Director"
                );

                const cast = credits?.cast ?? details?.credits?.cast ?? [];

                const formattedMovie = {
                    id: details.id ?? details.tmdb_movie_id,
                    title: details.title ?? details.name ?? "Untitled Movie",
                    tagline: details.tagline ?? "",

                    year: (
                        details.release_date ??
                        details.first_air_date ??
                        ""
                    ).substring(0, 4),

                    releaseDate: details.release_date || "Not available",

                    rating: Number(
                        details.vote_average ?? details.rating ?? 0
                    ).toFixed(1),

                    runtime: formatRuntime(details.runtime),

                    genres: Array.isArray(details.genres)
                        ? details.genres.map((genre) =>
                            typeof genre === "string"
                                ? genre
                                : genre.name
                        )
                        : [],

                    overview: details.overview || "No overview available.",

                    poster: getImage(
                        details.poster_path ?? details.poster
                    ),

                    backdrop: getImage(
                        details.backdrop_path ?? details.backdrop,
                        "original"
                    ),

                    director: director?.name ?? details.director ?? "Not available",

                    cast: cast.slice(0, 10).map((actor) => ({
                        id: actor.id,
                        name: actor.name ?? actor.original_name
                    }))
                };

                setMovie(formattedMovie);

            } catch (err) {
                if (!cancelled) {
                    setDetailsError(
                        err.response?.data?.message ||
                        err.message ||
                        "Unable to load movie details."
                    );
                }
            } finally {
                if (!cancelled) {
                    setDetailsLoading(false);
                }
            }
        };

        fetchMovieDetails();

        return () => {
            cancelled = true;
        };
    }, [movieId]);

    // Fetch Movie Trailer
    useEffect(() => {
        let cancelled = false;

        const fetchMovieTrailer = async () => {
            setTrailer(null);
            setTrailerLoading(true);

            try {
                const response = await getMovieVideos(movieId);

                if (cancelled) return;

                const data = extractData(response);

                const videos = Array.isArray(data)
                    ? data
                    : data?.results ?? [];

                const youtubeVideos = videos.filter(
                    (video) =>
                        video.site === "YouTube" &&
                        video.key &&
                        ["Trailer", "Teaser", "Clip"].includes(video.type)
                );

                const selectedTrailer =
                    youtubeVideos.find(
                        (video) =>
                            video.type === "Trailer" &&
                            video.official === true
                    ) ??
                    youtubeVideos.find(
                        (video) => video.type === "Trailer"
                    ) ??
                    youtubeVideos.find(
                        (video) =>
                            video.type === "Teaser" &&
                            video.official === true
                    ) ??
                    youtubeVideos.find(
                        (video) => video.type === "Teaser"
                    ) ??
                    youtubeVideos[0] ??
                    null;

                setTrailer(selectedTrailer);

            } catch (error) {
                console.error("Movie trailer error:", error);

                if (!cancelled) {
                    setTrailer(null);
                }
            } finally {
                if (!cancelled) {
                    setTrailerLoading(false);
                }
            }
        };

        if (Number.isInteger(movieId) && movieId > 0) {
            fetchMovieTrailer();
        } else {
            setTrailerLoading(false);
        }

        return () => {
            cancelled = true;
        };
    }, [movieId]);

    // Fetch Similar Movies
    useEffect(() => {
        let cancelled = false;

        const fetchSimilarMovies = async () => {
            setSimilarLoading(true);
            setSimilarMovies([]);

            try {
                const response = await getSimilarMovies(movieId);

                if (cancelled) return;

                const data = extractData(response);

                const movies = Array.isArray(data)
                    ? data
                    : data?.results ?? [];

                const filteredMovies = movies.filter(
                    (item) => Number(item.id) !== movieId
                );

                setSimilarMovies(filteredMovies);

            } catch (error) {
                console.error("Similar movies error:", error);

                if (!cancelled) {
                    setSimilarMovies([]);
                }
            } finally {
                if (!cancelled) {
                    setSimilarLoading(false);
                }
            }
        };

        if (Number.isInteger(movieId) && movieId > 0) {
            fetchSimilarMovies();
        } else {
            setSimilarLoading(false);
        }

        return () => {
            cancelled = true;
        };
    }, [movieId]);

    // Load Watchlist and Favourites Status
    useEffect(() => {
        let cancelled = false;

        const loadMovieStatus = async () => {
            if (!isAuthenticated || !Number.isInteger(movieId) || movieId <= 0) {
                setIsWatchlisted(false);
                setIsFavourite(false);
                setStatusLoading(false);
                return;
            }

            try {
                setStatusLoading(true);

                const results = await Promise.allSettled([
                    getWatchlist(),
                    getFavourites()
                ]);

                if (cancelled) return;

                if (results[0].status === "fulfilled") {
                    const items = extractItems(results[0].value);

                    const exists = items.some((item) => {
                        const itemId =
                            item.tmdb_movie_id ??
                            item.movie_id ??
                            item.movie?.id ??
                            item.id;

                        return Number(itemId) === movieId;
                    });

                    setIsWatchlisted(exists);
                }

                if (results[1].status === "fulfilled") {
                    const items = extractItems(results[1].value);

                    const exists = items.some((item) => {
                        const itemId =
                            item.tmdb_movie_id ??
                            item.movie_id ??
                            item.movie?.id ??
                            item.id;

                        return Number(itemId) === movieId;
                    });

                    setIsFavourite(exists);
                }

            } catch {
                // Keep movie details usable if list status fails.
            } finally {
                if (!cancelled) {
                    setStatusLoading(false);
                }
            }
        };

        loadMovieStatus();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated, movieId]);

    // Load Logged-in User's Rating
    useEffect(() => {
        let cancelled = false;

        const loadUserRating = async () => {
            setUserRating(null);
            setSelectedRating("");
            setRatingError("");
            setRatingMessage("");

            if (!isAuthenticated || !Number.isInteger(movieId) || movieId <= 0) {
                setRatingLoading(false);
                return;
            }

            try {
                setRatingLoading(true);

                const response = await getUserRatings();

                if (cancelled) return;

                const ratings = extractItems(response);

                const existingRating = ratings.find(
                    (item) =>
                        Number(item.tmdb_movie_id ?? item.movie_id) === movieId
                );

                if (existingRating) {
                    const value = Number(existingRating.rating);

                    setUserRating(value);
                    setSelectedRating(String(value));
                }

            } catch (error) {
                if (!cancelled) {
                    setRatingError(
                        error.response?.data?.message ||
                        "Unable to load your rating."
                    );
                }
            } finally {
                if (!cancelled) {
                    setRatingLoading(false);
                }
            }
        };

        loadUserRating();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated, movieId]);

    // Load Movie Reviews
    const loadMovieReviews = async () => {
        try {
            setReviewsLoading(true);
            setReviewsError("");

            const response = await getMovieReviews(movieId, 1);
            const data = extractItems(response);

            setReviews(data);

        } catch (error) {
            console.error("Load movie reviews error:", error);

            setReviewsError(
                error.response?.data?.message ||
                "Unable to load movie reviews."
            );
        } finally {
            setReviewsLoading(false);
        }
    };

    useEffect(() => {
        if (Number.isInteger(movieId) && movieId > 0) {
            loadMovieReviews();
        }
    }, [movieId]);

    // Add or Remove from Watchlist
    const handleWatchlist = async () => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        try {
            setActionError("");
            setWatchlistLoading(true);

            if (isWatchlisted) {
                await removeFromWatchlist(movieId);
                setIsWatchlisted(false);
            } else {
                await addToWatchlist(movieId);
                setIsWatchlisted(true);
            }

        } catch (err) {
            setActionError(
                err.response?.data?.message ||
                "Unable to update your watchlist."
            );
        } finally {
            setWatchlistLoading(false);
        }
    };

    // Add or Remove from Favourites
    const handleFavourite = async () => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        try {
            setActionError("");
            setFavouriteLoading(true);

            if (isFavourite) {
                await removeFromFavourites(movieId);
                setIsFavourite(false);
            } else {
                await addToFavourites(movieId);
                setIsFavourite(true);
            }

        } catch (err) {
            setActionError(
                err.response?.data?.message ||
                "Unable to update your favourites."
            );
        } finally {
            setFavouriteLoading(false);
        }
    };

    // Save or Update User Rating
    const handleSaveRating = async () => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        if (!selectedRating) {
            setRatingError("Please select a rating first.");
            return;
        }

        try {
            setRatingError("");
            setRatingMessage("");
            setRatingSaving(true);

            const ratingValue = Number(selectedRating);

            await submitMovieRating(movieId, ratingValue);

            setUserRating(ratingValue);
            setRatingMessage("Your rating has been saved successfully.");

        } catch (error) {
            setRatingError(
                error.response?.data?.message ||
                "Unable to save your rating."
            );
        } finally {
            setRatingSaving(false);
        }
    };

    // Delete User Rating
    const handleDeleteRating = async () => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        try {
            setRatingError("");
            setRatingMessage("");
            setRatingSaving(true);

            await deleteMovieRating(movieId);

            setUserRating(null);
            setSelectedRating("");
            setRatingMessage("Your rating has been removed.");

        } catch (error) {
            setRatingError(
                error.response?.data?.message ||
                "Unable to remove your rating."
            );
        } finally {
            setRatingSaving(false);
        }
    };

    // Submit Movie Review
    const handleSubmitReview = async (e) => {
        e.preventDefault();

        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        if (!reviewTitle.trim()) {
            setReviewError("Please enter a review title.");
            return;
        }

        if (!reviewText.trim() || reviewText.trim().length < 20) {
            setReviewError("Review must contain at least 20 characters.");
            return;
        }

        const ratingValue = Number(reviewRating);

        if (
            !Number.isFinite(ratingValue) ||
            ratingValue < 0.5 ||
            ratingValue > 10 ||
            Math.round(ratingValue * 2) !== ratingValue * 2
        ) {
            setReviewError("Please select a valid rating between 0.5 and 10.");
            return;
        }

        try {
            setReviewSubmitting(true);
            setReviewError("");
            setReviewMessage("");

            await createReview({
                movieId,
                title: reviewTitle.trim(),
                review: reviewText.trim(),
                rating: ratingValue
            });

            setReviewTitle("");
            setReviewText("");
            setReviewRating("");

            setReviewMessage("Your review has been submitted successfully.");

            await loadMovieReviews();

        } catch (error) {
            setReviewError(
                error.response?.data?.message ||
                "Unable to submit your review."
            );
        } finally {
            setReviewSubmitting(false);
        }
    };

    // Loading State
    if (detailsLoading) {
        return (
            <section className="movie-details-page">
                <div className="container movie-details-message">
                    Loading movie details...
                </div>
            </section>
        );
    }

    // Error State
    if (detailsError || !movie) {
        return (
            <section className="movie-details-page">
                <div className="container movie-details-message">
                    <h2>Movie Details Unavailable</h2>

                    <p>{detailsError || "Movie not found."}</p>

                    <Link to="/movies" className="review-link">
                        Explore Movies
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <div className="movie-details-page">

            {/* Movie Hero Section */}

            <div
                className="movie-backdrop"
                style={{
                    backgroundImage: movie.backdrop
                        ? `
                            linear-gradient(
                                to right,
                                rgba(11,11,15,0.98),
                                rgba(11,11,15,0.75)
                            ),
                            url(${movie.backdrop})
                        `
                        : "linear-gradient(to right, #0b0b0f, #252530)"
                }}
            >

                <div className="container movie-details-container">

                    <div className="movie-details-poster">

                        {movie.poster ? (
                            <img
                                src={movie.poster}
                                alt={movie.title}
                            />
                        ) : (
                            <div className="movie-poster-placeholder">
                                No Poster Available
                            </div>
                        )}

                    </div>

                    <div className="movie-information">

                        <h1>
                            {movie.title} ({movie.year || "Year unknown"})
                        </h1>

                        {movie.tagline && (
                            <p className="movie-tagline">
                                {movie.tagline}
                            </p>
                        )}

                        <div className="movie-meta">

                            <span>
                                <FaCalendarAlt />
                                {movie.releaseDate}
                            </span>

                            <span>
                                <FaClock />
                                {movie.runtime}
                            </span>

                        </div>

                        <div className="movie-rating">
                            <FaStar />
                            <strong>{movie.rating}/10</strong>
                            <span>TMDB Rating</span>
                        </div>

                        <div className="movie-genres">
                            {movie.genres.map((genre) => (
                                <span key={genre}>
                                    {genre}
                                </span>
                            ))}
                        </div>

                        {actionError && (
                            <p className="movie-action-error" role="alert">
                                {actionError}
                            </p>
                        )}

                        <div className="movie-actions">

                            <button
                                className={isWatchlisted ? "active" : ""}
                                onClick={handleWatchlist}
                                disabled={watchlistLoading || statusLoading}
                            >
                                <FaBookmark />

                                {watchlistLoading
                                    ? "Please wait..."
                                    : isWatchlisted
                                        ? "Remove from Watchlist"
                                        : "Add to Watchlist"}
                            </button>

                            <button
                                className={`favourite-btn ${
                                    isFavourite ? "active" : ""
                                }`}
                                onClick={handleFavourite}
                                disabled={favouriteLoading || statusLoading}
                            >
                                <FaHeart />

                                {favouriteLoading
                                    ? "Please wait..."
                                    : isFavourite
                                        ? "Remove from Favourites"
                                        : "Add to Favourites"}
                            </button>

                        </div>

                    </div>

                </div>

            </div>

            {/* Movie Content */}

            <section className="container movie-content">

                {/* Overview */}

                <div className="movie-overview">
                    <h2>Overview</h2>
                    <p>{movie.overview}</p>
                </div>

                {/* User Rating */}

                <div className="movie-user-rating-section">

                    <h2>
                        <FaStar /> Rate This Movie
                    </h2>

                    {!isAuthenticated ? (
                        <p>
                            Please <Link to="/login">login</Link> to rate this movie.
                        </p>
                    ) : (
                        <>
                            {ratingLoading ? (
                                <p>Loading your rating...</p>
                            ) : (
                                <div className="user-rating-content">

                                    <p>
                                        Your Rating:{" "}
                                        <strong>
                                            {userRating !== null
                                                ? `${Number(userRating).toFixed(1)}/10`
                                                : "Not rated yet"}
                                        </strong>
                                    </p>

                                    <div className="user-rating-controls">

                                        <select
                                            value={selectedRating}
                                            onChange={(e) => {
                                                setSelectedRating(e.target.value);
                                                setRatingError("");
                                                setRatingMessage("");
                                            }}
                                            disabled={ratingSaving}
                                        >
                                            <option value="">
                                                Select Rating
                                            </option>

                                            {Array.from(
                                                { length: 20 },
                                                (_, index) => (index + 1) * 0.5
                                            ).map((value) => (
                                                <option key={value} value={value}>
                                                    {value.toFixed(1)} / 10
                                                </option>
                                            ))}
                                        </select>

                                        <button
                                            type="button"
                                            onClick={handleSaveRating}
                                            disabled={
                                                ratingSaving ||
                                                !selectedRating ||
                                                Number(selectedRating) === userRating
                                            }
                                        >
                                            {ratingSaving
                                                ? "Please wait..."
                                                : userRating !== null
                                                    ? "Update Rating"
                                                    : "Submit Rating"}
                                        </button>

                                        {userRating !== null && (
                                            <button
                                                type="button"
                                                className="delete-rating-btn"
                                                onClick={handleDeleteRating}
                                                disabled={ratingSaving}
                                            >
                                                Remove Rating
                                            </button>
                                        )}

                                    </div>

                                    {ratingError && (
                                        <p className="rating-error" role="alert">
                                            {ratingError}
                                        </p>
                                    )}

                                    {ratingMessage && (
                                        <p className="rating-success" role="status">
                                            {ratingMessage}
                                        </p>
                                    )}

                                </div>
                            )}
                        </>
                    )}

                </div>

                {/* Write Review Form */}

                <div className="movie-write-review-section">

                    <h2>
                        <FaPen /> Write a Review
                    </h2>

                    {!isAuthenticated ? (
                        <p>
                            Please <Link to="/login">login</Link> to write a review.
                        </p>
                    ) : (
                        <form
                            className="movie-review-form"
                            onSubmit={handleSubmitReview}
                        >

                            <div className="review-form-group">

                                <label htmlFor="review-title">
                                    Review Title
                                </label>

                                <input
                                    id="review-title"
                                    type="text"
                                    placeholder="Give your review a title"
                                    value={reviewTitle}
                                    onChange={(e) => {
                                        setReviewTitle(e.target.value);
                                        setReviewError("");
                                    }}
                                    maxLength={150}
                                    required
                                />

                            </div>

                            <div className="review-form-group">

                                <label htmlFor="review-description">
                                    Your Experience
                                </label>

                                <textarea
                                    id="review-description"
                                    placeholder="What did you think about this movie?"
                                    value={reviewText}
                                    onChange={(e) => {
                                        setReviewText(e.target.value);
                                        setReviewError("");
                                    }}
                                    rows={5}
                                    maxLength={5000}
                                    required
                                />

                                <small>
                                    Minimum 20 characters.
                                </small>

                            </div>

                            <div className="review-form-group">

                                <label htmlFor="review-rating">
                                    Your Rating
                                </label>

                                <select
                                    id="review-rating"
                                    value={reviewRating}
                                    onChange={(e) => {
                                        setReviewRating(e.target.value);
                                        setReviewError("");
                                    }}
                                    required
                                >
                                    <option value="">Select Rating</option>

                                    {Array.from(
                                        { length: 20 },
                                        (_, index) => (index + 1) * 0.5
                                    ).map((value) => (
                                        <option key={value} value={value}>
                                            {value.toFixed(1)} / 10
                                        </option>
                                    ))}
                                </select>

                            </div>

                            {reviewError && (
                                <p className="rating-error" role="alert">
                                    {reviewError}
                                </p>
                            )}

                            {reviewMessage && (
                                <p className="rating-success" role="status">
                                    {reviewMessage}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="submit-review-btn"
                                disabled={reviewSubmitting}
                            >
                                {reviewSubmitting ? (
                                    <>
                                        <FaSpinner className="loading-spinner" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <FaPen />
                                        Submit Review
                                    </>
                                )}
                            </button>

                        </form>
                    )}

                </div>

                {/* All Movie Reviews */}

                <div className="movie-reviews-section">

                    <div className="movie-reviews-heading">
                        <h2>Movie Reviews</h2>
                        <span>{reviews.length} Reviews</span>
                    </div>

                    {reviewsLoading ? (
                        <p>Loading movie reviews...</p>
                    ) : reviewsError ? (
                        <div className="movie-reviews-error">
                            <p>{reviewsError}</p>

                            <button
                                type="button"
                                onClick={loadMovieReviews}
                            >
                                Retry
                            </button>
                        </div>
                    ) : reviews.length > 0 ? (

                        <div className="movie-reviews-list">

                            {reviews.map((review) => {

                                const reviewId = review.id ?? review.review_id;

                                const reviewer =
                                    review.user_name ??
                                    review.username ??
                                    review.name ??
                                    "CineScope User";

                                const description =
                                    review.review_text ??
                                    review.review ??
                                    review.content ??
                                    "";

                                const reviewRating = Number(
                                    review.rating ?? 0
                                );

                                return (
                                    <article
                                        className="movie-review-card"
                                        key={reviewId}
                                    >

                                        <div className="movie-review-card-header">

                                            <div className="reviewer-information">
                                                <div className="reviewer-avatar">
                                                    {reviewer.charAt(0).toUpperCase()}
                                                </div>

                                                <div>
                                                    <h3>{reviewer}</h3>

                                                    <span>
                                                        {formatDate(
                                                            review.created_at ??
                                                            review.updated_at
                                                        )}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="movie-review-rating">
                                                <FaStar />
                                                {reviewRating.toFixed(1)}/10
                                            </div>

                                        </div>

                                        {review.title && (
                                            <h4>{review.title}</h4>
                                        )}

                                        <p className="movie-review-description">
                                            {description}
                                        </p>

                                    </article>
                                );
                            })}

                        </div>

                    ) : (
                        <div className="movie-reviews-empty">
                            <FaPen />
                            <h3>No Reviews Yet</h3>
                            <p>Be the first person to review this movie.</p>
                        </div>
                    )}

                </div>

                {/* Movie Trailer */}

                <div className="movie-trailer-section">

                    <h2>
                        <FaPlay /> Official Trailer
                    </h2>

                    {trailerLoading ? (
                        <p>Loading movie trailer...</p>
                    ) : trailer ? (
                        <div className="movie-trailer-player">

                            <iframe
                                src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
                                title={`${movie.title} Trailer`}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                            />

                        </div>
                    ) : (
                        <p className="movie-trailer-unavailable">
                            Trailer not available for this movie.
                        </p>
                    )}

                </div>

                {/* Director */}

                <div className="movie-crew">
                    <h2>Director</h2>
                    <p>{movie.director}</p>
                </div>

                {/* Cast */}

                <div className="movie-cast">

                    <h2>Top Cast</h2>

                    <div className="cast-list">

                        {movie.cast.length > 0 ? (
                            movie.cast.map((actor) => (
                                <div
                                    className="cast-item"
                                    key={actor.id ?? actor.name}
                                >
                                    {actor.name}
                                </div>
                            ))
                        ) : (
                            <p>Cast information not available.</p>
                        )}

                    </div>

                </div>

                {/* Similar Movies */}

                <div className="similar-movies-section">

                    <h2>You May Also Like</h2>

                    {similarLoading ? (
                        <p>Loading similar movies...</p>
                    ) : similarMovies.length > 0 ? (

                        <div className="similar-movies-grid">

                            {similarMovies.slice(0, 8).map((similarMovie) => (

                                <Link
                                    to={`/movie/${similarMovie.id}`}
                                    className="similar-movie-card"
                                    key={similarMovie.id}
                                >

                                    {similarMovie.poster_path ? (
                                        <img
                                            src={getImage(similarMovie.poster_path)}
                                            alt={similarMovie.title}
                                        />
                                    ) : (
                                        <div className="similar-movie-placeholder">
                                            No Poster
                                        </div>
                                    )}

                                    <div className="similar-movie-info">

                                        <h3>{similarMovie.title}</h3>

                                        <p>
                                            <FaStar />
                                            {Number(
                                                similarMovie.vote_average || 0
                                            ).toFixed(1)}/10
                                        </p>

                                    </div>

                                </Link>

                            ))}

                        </div>

                    ) : (
                        <p>No similar movies available.</p>
                    )}

                </div>

            </section>

        </div>
    );
}

export default MovieDetails;
