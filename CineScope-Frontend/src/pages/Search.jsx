
import { useEffect, useState } from "react";
import MovieCard from "../components/movie/MovieCard";
import { searchMovies } from "../services/movieService";
import "../assets/styles/Search.css";

function Search() {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedGenre, setSelectedGenre] = useState("All");

    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalResults, setTotalResults] = useState(0);

    const genres = [
        { id: 28, name: "Action" },
        { id: 18, name: "Drama" },
        { id: 878, name: "Sci-Fi" },
        { id: 80, name: "Crime" },
        { id: 12, name: "Adventure" },
        { id: 35, name: "Comedy" },
        { id: 27, name: "Horror" },
        { id: 10749, name: "Romance" }
    ];

    // Fetch movies from TMDB
    useEffect(() => {
        const query = searchTerm.trim();

        if (!query) {
            setMovies([]);
            setTotalPages(0);
            setTotalResults(0);
            setError("");
            setLoading(false);
            return;
        }

        let cancelled = false;

        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                setError("");

                const response = await searchMovies(query, page);

                if (cancelled) return;

                if (!response?.status) {
                    throw new Error(
                        response?.message || "Unable to search movies."
                    );
                }

                const results = response.data || [];

                const formattedMovies = results.map((movie) => ({
                    id: movie.id,
                    title: movie.title || movie.original_title || "Untitled",
                    year: movie.release_date
                        ? movie.release_date.substring(0, 4)
                        : "N/A",
                    rating: Number(movie.vote_average || 0).toFixed(1),
                    poster: movie.poster_path
                        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                        : "",
                    genre_ids: movie.genre_ids || []
                }));

                setMovies(formattedMovies);
                setTotalPages(response.meta?.total_pages || 0);
                setTotalResults(response.meta?.total_results || 0);

            } catch (err) {
                if (!cancelled) {
                    console.error("Movie Search Error:", err);
                    setMovies([]);
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Unable to load movies. Please try again."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }, 400);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };

    }, [searchTerm, page]);

    // Filter current search results by genre
    const filteredMovies = movies.filter((movie) => {
        if (selectedGenre === "All") {
            return true;
        }

        return movie.genre_ids.includes(Number(selectedGenre));
    });

    const handleSearchChange = (value) => {
        setSearchTerm(value);
        setPage(1);
        setSelectedGenre("All");
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    return (
        <section className="search-page">
            <div className="container">

                <div className="search-header">
                    <h1>Discover Movies</h1>
                    <p>
                        Search and explore your favourite movies.
                    </p>
                </div>

                <div className="search-controls">

                    <div className="search-input-wrapper">
                        <input
                            type="text"
                            placeholder="Search movies by title..."
                            value={searchTerm}
                            onChange={(e) =>
                                handleSearchChange(e.target.value)
                            }
                        />
                    </div>

                    <select
                        value={selectedGenre}
                        onChange={(e) =>
                            setSelectedGenre(e.target.value)
                        }
                    >
                        <option value="All">All Genres</option>

                        {genres.map((genre) => (
                            <option
                                key={genre.id}
                                value={genre.id}
                            >
                                {genre.name}
                            </option>
                        ))}
                    </select>

                </div>

                <div className="search-results-header">
                    <h2>Explore Movies</h2>

                    <span>
                        {searchTerm.trim()
                            ? `${totalResults} Movies Found`
                            : "Search for a movie"}
                    </span>
                </div>

                {loading && (
                    <div className="search-loading">
                        <p>Searching movies...</p>
                    </div>
                )}

                {!loading && error && (
                    <div className="no-movies">
                        <h3>Something Went Wrong</h3>
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => setPage((current) => current)}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && !searchTerm.trim() && (
                    <div className="no-movies">
                        <h3>Find Your Favourite Movie</h3>
                        <p>
                            Enter a movie name above to see search results.
                        </p>
                    </div>
                )}

                {!loading && !error && searchTerm.trim() &&
                    filteredMovies.length > 0 && (
                    <>
                        <div className="movies-grid">
                            {filteredMovies.map((movie) => (
                                <MovieCard
                                    key={movie.id}
                                    movie={movie}
                                />
                            ))}
                        </div>

                        <div className="search-pagination">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => handlePageChange(page - 1)}
                            >
                                Previous
                            </button>

                            <span>
                                Page {page} of {totalPages}
                            </span>

                            <button
                                type="button"
                                disabled={page >= totalPages}
                                onClick={() => handlePageChange(page + 1)}
                            >
                                Next
                            </button>
                        </div>
                    </>
                )}

                {!loading && !error && searchTerm.trim() &&
                    filteredMovies.length === 0 && (
                    <div className="no-movies">
                        <h3>No Movies Found</h3>
                        <p>
                            Try another movie name or select a different genre.
                        </p>
                    </div>
                )}

            </div>
        </section>
    );
}

export default Search;
