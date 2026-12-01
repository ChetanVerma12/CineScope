
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    FaSearch,
    FaEye,
    FaFilm,
    FaChevronLeft,
    FaChevronRight
} from "react-icons/fa";

import {
    getPopularMovies,
    searchMovies
} from "../../services/movieService";

import { useAuth } from "../../context/AuthContext";

import "../../assets/styles/AdminMovies.css";

function AdminMovies() {

    const { logout } = useAuth();

    const [searchTerm, setSearchTerm] = useState("");
    const [movies, setMovies] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalMovies, setTotalMovies] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ======================================
    // FETCH MOVIES
    // ======================================

    const fetchMovies = async (page = 1, query = "") => {

        try {

            setLoading(true);
            setError("");

            const response = query.trim()
                ? await searchMovies(query.trim(), page)
                : await getPopularMovies();

            if (!response?.status) {
                throw new Error(
                    response?.message || "Unable to fetch movies."
                );
            }

            setMovies(response.data || []);

            setCurrentPage(response.meta?.page || page);
            setTotalPages(response.meta?.total_pages || 1);
            setTotalMovies(response.meta?.total_results || 0);

        } catch (err) {

            console.error("Admin Movies Error:", err);

            setMovies([]);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Something went wrong while fetching movies."
            );

        } finally {

            setLoading(false);

        }

    };

    // ======================================
    // INITIAL MOVIE FETCH
    // ======================================

    useEffect(() => {
        fetchMovies(1, "");
    }, []);

    // ======================================
    // SEARCH HANDLER
    // ======================================

    const handleSearch = (e) => {

        const value = e.target.value;

        setSearchTerm(value);
        setCurrentPage(1);

        fetchMovies(1, value);

    };

    // ======================================
    // PAGINATION
    // ======================================

    const handlePageChange = (page) => {

        if (page < 1 || page > totalPages) {
            return;
        }

        fetchMovies(page, searchTerm);

    };

    // ======================================
    // LOGOUT AND REDIRECT
    // ======================================

    const handleMovieAction = async () => {

        await logout();

    };

    // ======================================
    // FORMAT RELEASE YEAR
    // ======================================

    const getReleaseYear = (date) => {

        if (!date) {
            return "N/A";
        }

        return date.split("-")[0];

    };

    return (

        <div className="admin-movies-page">

            {/* Page Heading */}

            <div className="admin-movies-heading">

                <div>
                    <h1>Movies Management</h1>
                    <p>View and manage the movie catalogue.</p>
                </div>

                <div className="admin-movies-total">
                    <FaFilm />
                    {totalMovies.toLocaleString("en-IN")} Movies
                </div>

            </div>

            {/* Search */}

            <div className="admin-movies-toolbar">

                <div className="admin-movie-search">

                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Search movies by title..."
                        value={searchTerm}
                        onChange={handleSearch}
                    />

                </div>

            </div>

            {/* Movies Table */}

            <div className="admin-movies-table-container">

                <table className="admin-movies-table">

                    <thead>

                        <tr>
                            <th>Movie ID</th>
                            <th>Movie Title</th>
                            <th>Release Year</th>
                            <th>TMDB Rating</th>
                            <th>Actions</th>
                        </tr>

                    </thead>

                    <tbody>

                        {loading ? (

                            <tr>
                                <td colSpan="5" className="admin-no-movies">
                                    Loading movies...
                                </td>
                            </tr>

                        ) : error ? (

                            <tr>
                                <td colSpan="5" className="admin-no-movies">
                                    {error}
                                </td>
                            </tr>

                        ) : movies.length > 0 ? (

                            movies.map((movie) => (

                                <tr key={movie.id}>

                                    <td>#{movie.id}</td>

                                    <td className="admin-movie-title">
                                        {movie.title}
                                    </td>

                                    <td>
                                        {getReleaseYear(movie.release_date)}
                                    </td>

                                    <td>
                                        <span className="admin-movie-rating">
                                            ★ {Number(movie.vote_average || 0).toFixed(1)}/10
                                        </span>
                                    </td>

                                    <td>

                                        <div className="admin-movie-actions">

                                            <button
                                                type="button"
                                                className="admin-view-btn"
                                                title="Logout and go to login"
                                                onClick={handleMovieAction}
                                            >
                                                <FaEye />
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))

                        ) : (

                            <tr>
                                <td colSpan="5" className="admin-no-movies">
                                    No movies found.
                                </td>
                            </tr>

                        )}

                    </tbody>

                </table>

            </div>

            {/* Pagination */}

            {!loading && !error && totalPages > 1 && (

                <div className="admin-movies-pagination">

                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                    >
                        <FaChevronLeft />
                        Previous
                    </button>

                    <span>
                        Page {currentPage} of {totalPages}
                    </span>

                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                    >
                        Next
                        <FaChevronRight />
                    </button>

                </div>

            )}

        </div>

    );

}

export default AdminMovies;
