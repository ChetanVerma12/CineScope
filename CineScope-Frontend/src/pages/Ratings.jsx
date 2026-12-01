
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    FaStar,
    FaTrash,
    FaEdit,
    FaSpinner,
    FaRedo,
    FaSave,
    FaTimes
} from "react-icons/fa";

import {
    getUserRatings,
    submitMovieRating,
    deleteMovieRating
} from "../services/userService";

import { getMovieDetails } from "../services/movieService";

import "../assets/styles/Ratings.css";

function Ratings() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [editingId, setEditingId] = useState(null);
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

    // Extract ratings array
    const extractRatings = (response) => {
        const data = extractData(response);

        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.ratings)) return data.ratings;
        if (Array.isArray(data?.items)) return data.items;

        return [];
    };

    // Load actual TMDB movie details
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

    // Normalize rating and movie details
    const normalizeRating = (item, movieDetails) => {
        const movie = movieDetails ?? item?.movie ?? {};

        const id = Number(
            item?.tmdb_movie_id ??
            item?.movie_id ??
            movie?.id
        );

        const posterPath =
            movie?.poster_path ??
            movie?.poster ??
            null;

        const releaseDate =
            movie?.release_date ??
            movie?.first_air_date ??
            "";

        return {
            id,

            title:
                movie?.title ??
                movie?.name ??
                item?.movie?.title ??
                "Movie Details Unavailable",

            year: releaseDate
                ? releaseDate.toString().slice(0, 4)
                : "N/A",

            userRating: Number(
                item?.user_rating ??
                item?.rating ??
                item?.userRating ??
                0
            ),

            tmdbRating: Number(
                movie?.vote_average ??
                movie?.tmdb_rating ??
                movie?.tmdbRating ??
                0
            ),

            poster: posterPath
                ? posterPath.startsWith("http")
                    ? posterPath
                    : `https://image.tmdb.org/t/p/w500${posterPath}`
                : null
        };
    };

    // Load user ratings and TMDB movie details
    const loadRatings = async () => {
        try {
            setLoading(true);
            setError("");
            setSuccess("");

            // First fetch user's ratings
            const response = await getUserRatings();
            const ratings = extractRatings(response);

            // Fetch TMDB details for every rated movie
            const formattedMovies = await Promise.all(
                ratings.map(async (item) => {
                    const movieId = Number(
                        item.tmdb_movie_id ??
                        item.movie_id ??
                        item.movie?.id
                    );

                    if (!Number.isInteger(movieId) || movieId <= 0) {
                        return null;
                    }

                    const movieDetails = await fetchMovieDetails(movieId);

                    return normalizeRating(item, movieDetails);
                })
            );

            setMovies(
                formattedMovies.filter(Boolean)
            );

        } catch (err) {
            console.error("Load ratings error:", err);

            setError(
                err?.response?.data?.message ||
                "Unable to load your ratings. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // Load ratings on page open
    useEffect(() => {
        loadRatings();
    }, []);

    // Start editing rating
    const handleEdit = (movie) => {
        setEditingId(movie.id);
        setEditRating(String(movie.userRating));
        setError("");
        setSuccess("");
    };

    // Cancel rating edit
    const handleCancelEdit = () => {
        setEditingId(null);
        setEditRating("");
    };

    // Update user rating
    const handleUpdateRating = async (movieId) => {
        const rating = Number(editRating);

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
            setSavingId(movieId);
            setError("");
            setSuccess("");

            await submitMovieRating(movieId, rating);

            setMovies((previousMovies) =>
                previousMovies.map((movie) =>
                    String(movie.id) === String(movieId)
                        ? { ...movie, userRating: rating }
                        : movie
                )
            );

            setEditingId(null);
            setEditRating("");

            setSuccess("Your rating has been updated successfully.");

        } catch (err) {
            setError(
                err?.response?.data?.message ||
                "Unable to update your rating. Please try again."
            );
        } finally {
            setSavingId(null);
        }
    };

    // Delete user rating
    const handleDeleteRating = async (movieId) => {
        try {
            setDeletingId(movieId);
            setError("");
            setSuccess("");

            await deleteMovieRating(movieId);

            setMovies((previousMovies) =>
                previousMovies.filter(
                    (movie) => String(movie.id) !== String(movieId)
                )
            );

            if (String(editingId) === String(movieId)) {
                setEditingId(null);
                setEditRating("");
            }

            setSuccess("Rating removed successfully.");

        } catch (err) {
            setError(
                err?.response?.data?.message ||
                "Unable to delete this rating. Please try again."
            );
        } finally {
            setDeletingId(null);
        }
    };

    // Loading screen
    if (loading) {
        return (
            <section className="ratings-page">
                <div className="container ratings-loading">
                    <FaSpinner className="loading-spinner" />
                    <p>Loading your ratings...</p>
                </div>
            </section>
        );
    }

    return (
        <section className="ratings-page">
            <div className="container">

                {/* Header */}
                <div className="ratings-header">

                    <div>
                        <h1>
                            <FaStar /> My Ratings
                        </h1>

                        <p>All movies you have rated.</p>
                    </div>

                    <span>
                        {movies.length} Rated Movies
                    </span>

                </div>

                {/* Error Message */}
                {error && (
                    <div className="ratings-message ratings-error">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={loadRatings}
                        >
                            <FaRedo /> Retry
                        </button>
                    </div>
                )}

                {/* Success Message */}
                {success && (
                    <div className="ratings-message ratings-success">
                        {success}
                    </div>
                )}

                {/* Ratings List */}
                {movies.length > 0 ? (

                    <div className="ratings-list">

                        {movies.map((movie) => (

                            <div className="rating-card" key={movie.id}>

                                {/* Poster */}
                                <Link to={`/movie/${movie.id}`}>

                                    {movie.poster ? (
                                        <img
                                            src={movie.poster}
                                            alt={movie.title}
                                        />
                                    ) : (
                                        <div className="rating-poster-placeholder">
                                            <FaStar />
                                            <span>No Poster</span>
                                        </div>
                                    )}

                                </Link>

                                {/* Movie Information */}
                                <div className="rating-movie-info">

                                    <h3>{movie.title}</h3>

                                    <p>{movie.year}</p>

                                    <div className="rating-scores">

                                        <div>
                                            <span>Your Rating</span>

                                            <strong>
                                                <FaStar />
                                                {movie.userRating.toFixed(1)}/10
                                            </strong>
                                        </div>

                                        <div>
                                            <span>TMDB Rating</span>

                                            <strong>
                                                <FaStar />
                                                {movie.tmdbRating.toFixed(1)}/10
                                            </strong>
                                        </div>

                                    </div>

                                    {/* Edit Rating */}
                                    {editingId === movie.id && (

                                        <div className="rating-edit-box">

                                            <label htmlFor={`rating-${movie.id}`}>
                                                Update Your Rating
                                            </label>

                                            <input
                                                id={`rating-${movie.id}`}
                                                type="number"
                                                min="0.5"
                                                max="10"
                                                step="0.5"
                                                value={editRating}
                                                onChange={(e) =>
                                                    setEditRating(e.target.value)
                                                }
                                            />

                                            <div className="rating-edit-actions">

                                                <button
                                                    type="button"
                                                    className="rating-update-btn"
                                                    onClick={() =>
                                                        handleUpdateRating(movie.id)
                                                    }
                                                    disabled={savingId === movie.id}
                                                >
                                                    {savingId === movie.id ? (
                                                        <FaSpinner className="loading-spinner" />
                                                    ) : (
                                                        <FaSave />
                                                    )}
                                                    Save
                                                </button>

                                                <button
                                                    type="button"
                                                    className="rating-cancel-btn"
                                                    onClick={handleCancelEdit}
                                                    disabled={savingId === movie.id}
                                                >
                                                    <FaTimes />
                                                    Cancel
                                                </button>

                                            </div>

                                        </div>
                                    )}

                                </div>

                                {/* Actions */}
                                <div className="rating-actions">

                                    <Link to={`/movie/${movie.id}`}>
                                        View Movie
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() => handleEdit(movie)}
                                        title="Edit rating"
                                        disabled={
                                            editingId === movie.id ||
                                            deletingId === movie.id
                                        }
                                    >
                                        <FaEdit />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDeleteRating(movie.id)
                                        }
                                        title="Remove rating"
                                        disabled={deletingId === movie.id}
                                    >
                                        {deletingId === movie.id ? (
                                            <FaSpinner className="loading-spinner" />
                                        ) : (
                                            <FaTrash />
                                        )}
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                ) : (

                    /* Empty State */
                    !error && (
                        <div className="empty-ratings">

                            <FaStar />

                            <h2>No Ratings Yet</h2>

                            <p>
                                Explore movies and start rating them.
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

export default Ratings;
