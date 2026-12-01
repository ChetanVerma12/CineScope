
import { useEffect, useState } from "react";
import MovieCard from "./MovieCard";
import { getTrendingMovies } from "../../services/movieService";
import "../../assets/styles/TrendingMovies.css";

function TrendingMovies() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchTrendingMovies = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getTrendingMovies();

            // Handle common API response structures
            const data =
                response?.data?.data ??
                response?.data ??
                response;

            const movieList = Array.isArray(data)
                ? data
                : data?.results ?? data?.movies ?? [];

            const formattedMovies = movieList.map((movie) => ({
                id: movie.id ?? movie.tmdb_movie_id,
                title: movie.title ?? movie.name ?? "Untitled Movie",
                year: (
                    movie.release_date ??
                    movie.first_air_date ??
                    ""
                ).substring(0, 4),
                rating: Number(
                    movie.vote_average ?? movie.rating ?? 0
                ).toFixed(1),
                poster: movie.poster_path
                    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                    : movie.poster ?? null
            }));

            setMovies(formattedMovies);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load trending movies. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTrendingMovies();
    }, []);

    return (
        <section className="section">
            <div className="container">

                <h2 className="section-title">
                    Trending Movies
                </h2>

                {loading && (
                    <div className="movie-loading">
                        Loading trending movies...
                    </div>
                )}

                {!loading && error && (
                    <div className="movie-error">
                        <p>{error}</p>

                        <button onClick={fetchTrendingMovies}>
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && movies.length === 0 && (
                    <p className="movie-empty">
                        No trending movies found.
                    </p>
                )}

                {!loading && !error && movies.length > 0 && (
                    <div className="movie-grid">
                        {movies.map((movie) => (
                            <MovieCard
                                key={movie.id}
                                movie={movie}
                            />
                        ))}
                    </div>
                )}

            </div>
        </section>
    );
}

export default TrendingMovies;
