
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    FaBookmark,
    FaTrash,
    FaStar,
    FaSpinner,
    FaRedo,
    FaFilm
} from "react-icons/fa";

import {
    getWatchlist,
    removeFromWatchlist
} from "../services/userService";

import { getMovieDetails } from "../services/movieService";

import "../assets/styles/Watchlist.css";

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/";

function extractData(response) {
    return response?.data?.data ?? response?.data ?? response;
}

function extractWatchlistItems(response) {
    const data = extractData(response);

    if (Array.isArray(data)) return data;

    return (
        data?.watchlist ??
        data?.movies ??
        data?.items ??
        data?.results ??
        []
    );
}

function getImage(path) {
    if (!path) return null;

    if (path.startsWith("http")) return path;

    return `${IMAGE_BASE_URL}w500${path}`;
}

function normalizeMovie(response, watchlistItem) {
    const data = extractData(response);

    const movie = data?.movie ?? data?.details ?? data;

    const id =
        movie?.id ??
        movie?.tmdb_movie_id ??
        watchlistItem?.tmdb_movie_id ??
        watchlistItem?.movie_id ??
        watchlistItem?.id;

    const releaseDate =
        movie?.release_date ??
        movie?.first_air_date ??
        "";

    const genres = Array.isArray(movie?.genres)
        ? movie.genres
            .map((genre) =>
                typeof genre === "string"
                    ? genre
                    : genre?.name
            )
            .filter(Boolean)
            .join(", ")
        : movie?.genre ?? "Movie";

    return {
        id,
        title: movie?.title ?? movie?.name ?? "Untitled Movie",

        year: releaseDate
            ? releaseDate.toString().slice(0, 4)
            : "N/A",

        rating: Number(
            movie?.vote_average ??
            movie?.rating ??
            0
        ).toFixed(1),

        genre: genres || "Movie",

        poster: getImage(
            movie?.poster_path ?? movie?.poster
        )
    };
}

function Watchlist() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [removingId, setRemovingId] = useState(null);
    const [error, setError] = useState("");

    // Load saved movie IDs and fetch their TMDB details
    const loadWatchlist = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getWatchlist();

            const watchlistItems = extractWatchlistItems(response);

            if (watchlistItems.length === 0) {
                setMovies([]);
                return;
            }

            const validItems = watchlistItems
                .map((item) => ({
                    item,
                    movieId: Number(
                        item?.tmdb_movie_id ??
                        item?.movie_id ??
                        item?.movie?.id ??
                        item?.id
                    )
                }))
                .filter(({ movieId }) =>
                    Number.isInteger(movieId) && movieId > 0
                );

            // Fetch movie details through the CI3 backend
            const detailResults = await Promise.allSettled(
                validItems.map(({ movieId }) =>
                    getMovieDetails(movieId)
                )
            );

            const formattedMovies = detailResults
                .map((result, index) => {
                    if (result.status !== "fulfilled") {
                        console.error(
                            "Unable to fetch watchlist movie:",
                            validItems[index].movieId,
                            result.reason
                        );
                        return null;
                    }

                    return normalizeMovie(
                        result.value,
                        validItems[index].item
                    );
                })
                .filter((movie) =>
                    movie &&
                    movie.id !== undefined &&
                    movie.id !== null
                );

            setMovies(formattedMovies);

            if (validItems.length > 0 && formattedMovies.length === 0) {
                setError(
                    "Saved movies could not be loaded. Please try again."
                );
            }

        } catch (err) {
            console.error("Watchlist loading error:", err);

            setError(
                err?.response?.data?.message ||
                "Unable to load your watchlist. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    // Load watchlist when page opens
    useEffect(() => {
        loadWatchlist();
    }, [loadWatchlist]);

    // Remove movie from watchlist
    const handleRemove = async (movieId) => {
        try {
            setRemovingId(movieId);
            setError("");

            await removeFromWatchlist(movieId);

            setMovies((previousMovies) =>
                previousMovies.filter(
                    (movie) => Number(movie.id) !== Number(movieId)
                )
            );

        } catch (err) {
            setError(
                err?.response?.data?.message ||
                "Unable to remove this movie. Please try again."
            );
        } finally {
            setRemovingId(null);
        }
    };

    // Loading screen
    if (loading) {
        return (
            <section className="watchlist-page">
                <div className="container watchlist-loading">
                    <FaSpinner className="loading-spinner" />
                    <p>Loading your watchlist...</p>
                </div>
            </section>
        );
    }

    return (
        <section className="watchlist-page">

            <div className="container">

                {/* Header */}

                <div className="watchlist-header">

                    <div>
                        <h1>
                            <FaBookmark />
                            My Watchlist
                        </h1>

                        <p>
                            Movies you want to watch later.
                        </p>
                    </div>

                    <span className="watchlist-count">
                        {movies.length} {movies.length === 1 ? "Movie" : "Movies"}
                    </span>

                </div>

                {/* Error Message */}

                {error && (
                    <div className="watchlist-error">

                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={loadWatchlist}
                            disabled={loading}
                        >
                            <FaRedo />
                            Retry
                        </button>

                    </div>
                )}

                {/* Movie List */}

                {movies.length > 0 ? (

                    <div className="watchlist-grid">

                        {movies.map((movie) => (

                            <article
                                className="watchlist-card"
                                key={movie.id}
                            >

                                {/* Movie Poster */}

                                <Link
                                    to={`/movie/${movie.id}`}
                                    className="watchlist-poster-link"
                                >

                                    {movie.poster ? (
                                        <img
                                            src={movie.poster}
                                            alt={movie.title}
                                            onError={(event) => {
                                                event.currentTarget.style.display = "none";
                                                event.currentTarget.nextElementSibling.style.display = "flex";
                                            }}
                                        />
                                    ) : null}

                                    <div
                                        className="watchlist-poster-placeholder"
                                        style={{
                                            display: movie.poster ? "none" : "flex"
                                        }}
                                    >
                                        <FaFilm />
                                        <span>No Poster</span>
                                    </div>

                                </Link>

                                {/* Movie Information */}

                                <div className="watchlist-info">

                                    <h3>{movie.title}</h3>

                                    <p className="watchlist-movie-meta">
                                        {movie.year} · {movie.genre}
                                    </p>

                                    <div className="watchlist-rating">
                                        <FaStar />
                                        <span>{movie.rating}/10</span>
                                    </div>

                                    {/* Actions */}

                                    <div className="watchlist-actions">

                                        <Link to={`/movie/${movie.id}`}>
                                            View Details
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => handleRemove(movie.id)}
                                            title="Remove from watchlist"
                                            aria-label={`Remove ${movie.title} from watchlist`}
                                            disabled={removingId === movie.id}
                                        >
                                            {removingId === movie.id ? (
                                                <FaSpinner className="loading-spinner" />
                                            ) : (
                                                <FaTrash />
                                            )}
                                        </button>

                                    </div>

                                </div>

                            </article>

                        ))}

                    </div>

                ) : (

                    /* Empty Watchlist */

                    !error && (
                        <div className="empty-watchlist">

                            <FaBookmark />

                            <h2>Your Watchlist is Empty</h2>

                            <p>
                                Start adding movies that you want to watch.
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

export default Watchlist;
