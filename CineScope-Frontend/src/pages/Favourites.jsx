
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    FaHeart,
    FaTrash,
    FaStar,
    FaSpinner,
    FaRedo,
    FaFilm
} from "react-icons/fa";

import {
    getFavourites,
    removeFromFavourites
} from "../services/userService";

import { getMovieDetails } from "../services/movieService";

import "../assets/styles/Favourites.css";

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/";

function extractData(response) {
    return response?.data?.data ?? response?.data ?? response;
}

function extractFavouriteItems(response) {
    const data = extractData(response);

    if (Array.isArray(data)) return data;

    return (
        data?.favourites ??
        data?.favorites ??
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

function normalizeMovie(response, favouriteItem) {
    const data = extractData(response);

    const movie = data?.movie ?? data?.details ?? data;

    const id =
        movie?.id ??
        movie?.tmdb_movie_id ??
        favouriteItem?.tmdb_movie_id ??
        favouriteItem?.movie_id ??
        favouriteItem?.id;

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

function Favourites() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [removingId, setRemovingId] = useState(null);
    const [error, setError] = useState("");

    // Load favourites and fetch TMDB movie details
    const loadFavourites = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getFavourites();

            const favouriteItems = extractFavouriteItems(response);

            if (favouriteItems.length === 0) {
                setMovies([]);
                return;
            }

            const validItems = favouriteItems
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
                            "Unable to fetch favourite movie:",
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
                    "Favourite movies could not be loaded. Please try again."
                );
            }

        } catch (err) {
            console.error("Favourites loading error:", err);

            setError(
                err?.response?.data?.message ||
                "Unable to load your favourite movies. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    // Load favourites when page opens
    useEffect(() => {
        loadFavourites();
    }, [loadFavourites]);

    // Remove movie from favourites
    const handleRemove = async (movieId) => {
        try {
            setRemovingId(movieId);
            setError("");

            await removeFromFavourites(movieId);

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

    // Loading Screen
    if (loading) {
        return (
            <section className="favourites-page">
                <div className="container favourites-loading">
                    <FaSpinner className="loading-spinner" />
                    <p>Loading your favourite movies...</p>
                </div>
            </section>
        );
    }

    return (
        <section className="favourites-page">

            <div className="container">

                {/* Header */}

                <div className="favourites-header">

                    <div>
                        <h1>
                            <FaHeart />
                            My Favourites
                        </h1>

                        <p>
                            Your most loved movies in one place.
                        </p>
                    </div>

                    <span className="favourites-count">
                        {movies.length} {movies.length === 1 ? "Movie" : "Movies"}
                    </span>

                </div>

                {/* Error Message */}

                {error && (
                    <div className="favourites-error">

                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={loadFavourites}
                            disabled={loading}
                        >
                            <FaRedo />
                            Retry
                        </button>

                    </div>
                )}

                {/* Favourite Movies */}

                {movies.length > 0 ? (

                    <div className="favourites-grid">

                        {movies.map((movie) => (

                            <article
                                className="favourite-card"
                                key={movie.id}
                            >

                                {/* Movie Poster */}

                                <Link
                                    to={`/movie/${movie.id}`}
                                    className="favourite-poster-link"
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
                                        className="favourite-poster-placeholder"
                                        style={{
                                            display: movie.poster ? "none" : "flex"
                                        }}
                                    >
                                        <FaFilm />
                                        <span>No Poster</span>
                                    </div>

                                </Link>

                                {/* Movie Information */}

                                <div className="favourite-info">

                                    <h3>{movie.title}</h3>

                                    <p className="favourite-movie-meta">
                                        {movie.year} · {movie.genre}
                                    </p>

                                    <div className="favourite-rating">
                                        <FaStar />
                                        <span>{movie.rating}/10</span>
                                    </div>

                                    {/* Actions */}

                                    <div className="favourite-actions">

                                        <Link to={`/movie/${movie.id}`}>
                                            View Details
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => handleRemove(movie.id)}
                                            title="Remove from favourites"
                                            aria-label={`Remove ${movie.title} from favourites`}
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

                    /* Empty State */

                    !error && (
                        <div className="empty-favourites">

                            <FaHeart />

                            <h2>No Favourite Movies Yet</h2>

                            <p>
                                Add movies you love to your favourites collection.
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

export default Favourites;
