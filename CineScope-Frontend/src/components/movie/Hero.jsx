
import { Link } from "react-router-dom";
import "../../assets/styles/Hero.css";

function Hero() {
    return (
        <section className="hero">
            <div className="hero-overlay">

                <div className="container hero-content">

                    <span className="hero-tag">
                        #1 FEATURED MOVIE
                    </span>

                    <h1>
                        Discover Your
                        <br />
                        Next Favourite Movie
                    </h1>

                    <p className="hero-description">
                        Explore the world of cinema.
                        Discover trending movies, read reviews
                        and find your next favourite film.
                    </p>

                    <div className="hero-info">
                        <span>2026</span>
                        <span>Action</span>
                        <span>Drama</span>
                        <span>⭐ 8.5/10</span>
                    </div>

                    <div className="hero-buttons">

                        <Link to="/movies" className="hero-primary-btn">
                            Explore Movies
                        </Link>

                        <Link to="/movie/550" className="hero-secondary-btn">
                            More Details
                        </Link>

                    </div>

                </div>

            </div>
        </section>
    );
}

export default Hero;
