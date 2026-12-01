
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaStar, FaArrowLeft } from "react-icons/fa";
import { createReview } from "../services/reviewService";
import "../assets/styles/WriteReview.css";

function WriteReview() {
    const { id } = useParams();

    const [rating, setRating] = useState(0);
    const [review, setReview] = useState("");
    const [title, setTitle] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!rating) {
            setError("Please select a movie rating.");
            return;
        }

        if (!title.trim() || !review.trim()) {
            setError("Please fill in all fields.");
            return;
        }

        if (review.trim().length < 20) {
            setError("Review must contain at least 20 characters.");
            return;
        }

        if (!id || !Number.isInteger(Number(id))) {
            setError("Invalid movie ID.");
            return;
        }

        try {
            setLoading(true);

            await createReview({
                movieId: Number(id),
                title: title.trim(),
                review: review.trim(),
                rating: Number(rating)
            });

            setSuccess("Your review has been submitted successfully!");

            setRating(0);
            setTitle("");
            setReview("");

        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.message ||
                "Unable to submit your review. Please try again.";

            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="write-review-page">
            <div className="container">

                <Link to={`/movie/${id}`} className="back-to-movie">
                    <FaArrowLeft /> Back to Movie
                </Link>

                <div className="write-review-card">

                    <div className="write-review-heading">
                        <h1>Write a Review</h1>
                        <p>Share your experience with other movie lovers.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="write-review-field">
                            <label htmlFor="review-title">Review Title</label>

                            <input
                                id="review-title"
                                type="text"
                                placeholder="Give your review a title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                maxLength={150}
                                disabled={loading}
                            />
                        </div>

                        <div className="write-review-field">
                            <label>Your Rating</label>

                            <div className="rating-selector">
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        className={rating >= star ? "selected" : ""}
                                        onClick={() => setRating(star)}
                                        title={`${star}/10`}
                                        disabled={loading}
                                        aria-label={`Rate ${star} out of 10`}
                                    >
                                        <FaStar />
                                    </button>
                                ))}
                            </div>

                            <p className="selected-rating">
                                {rating
                                    ? `${rating}/10 Selected`
                                    : "Select your rating"}
                            </p>
                        </div>

                        <div className="write-review-field">
                            <label htmlFor="review-text">Your Review</label>

                            <textarea
                                id="review-text"
                                rows="7"
                                placeholder="What did you think about this movie?"
                                value={review}
                                onChange={(e) => setReview(e.target.value)}
                                disabled={loading}
                            />

                            <span className="character-count">
                                {review.length} characters
                            </span>
                        </div>

                        {error && (
                            <p className="write-review-error" role="alert">
                                {error}
                            </p>
                        )}

                        {success && (
                            <p className="write-review-success" role="status">
                                {success}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="submit-review-btn"
                            disabled={loading}
                        >
                            {loading ? "Submitting..." : "Submit Review"}
                        </button>

                    </form>
                </div>
            </div>
        </section>
    );
}

export default WriteReview;
