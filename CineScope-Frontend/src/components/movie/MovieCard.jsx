
import { Link } from "react-router-dom";
import "../../assets/styles/MovieCard.css";

function MovieCard({ movie }) {
    return (
        <div className="movie-card">

            <div className="movie-poster">
                <img
                    src={movie.poster}
                    alt={movie.title}
                />

                <span className="movie-rating">
                    ⭐ {movie.rating}
                </span>
            </div>

            <div className="movie-card-info">

                <h3>{movie.title}</h3>

                <p>{movie.year}</p>

                <Link
                    to={`/movie/${movie.id}`}
                    className="movie-details-btn"
                >
                    View Details
                </Link>

            </div>

        </div>
    );
}

export default MovieCard;
