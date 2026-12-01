import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin, FaInstagram } from "react-icons/fa";
import "../../assets/styles/Footer.css";

function Footer() {
    return (
        <footer className="footer">
            <div className="container footer-container">

                <div className="footer-about">
                    <h2 className="footer-logo">
                        Cine<span>Scope</span>
                    </h2>

                    <p>
                        Discover movies, explore ratings,
                        create your watchlist and share your reviews.
                    </p>
                </div>

                <div className="footer-links">
                    <h3>Quick Links</h3>

                    <Link to="/">Home</Link>
                    <Link to="/movies">Movies</Link>
                    <Link to="/watchlist">Watchlist</Link>
                    <Link to="/favourites">Favourites</Link>
                </div>

                <div className="footer-links">
                    <h3>Account</h3>

                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                    <Link to="/profile">My Profile</Link>
                    <Link to="/reviews">Reviews</Link>
                </div>

                <div className="footer-social">
                    <h3>Follow Us</h3>

                    <div className="social-icons">
                        <a href="https://github.com/" target="_blank" rel="noreferrer">
                            <FaGithub />
                        </a>

                        <a href="https://linkedin.com/" target="_blank" rel="noreferrer">
                            <FaLinkedin />
                        </a>

                        <a href="https://instagram.com/" target="_blank" rel="noreferrer">
                            <FaInstagram />
                        </a>
                    </div>
                </div>

            </div>

            <div className="footer-bottom">
                <p>
                    © {new Date().getFullYear()} CineScope.
                    All Rights Reserved.
                </p>
                <p>Made with ❤️ for Movie Lovers</p>
            </div>
        </footer>
    );
}

export default Footer;
