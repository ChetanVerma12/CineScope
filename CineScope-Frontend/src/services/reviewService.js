
import api from "./api";

// ======================================
// COMMON ERROR HANDLER
// ======================================
const handleServiceError = (error, serviceName) => {
    console.error(`${serviceName} Error:`, error);
    throw error;
};

// ======================================
// 1. GET REVIEWS OF A MOVIE
// Backend: GET /reviews/{movieId}
// ======================================
export const getMovieReviews = async (movieId, page = 1) => {
    try {
        const response = await api.get(
            `/movies/${movieId}/reviews`,
            {
                params: { page }
            }
        );

        return response.data;
    } catch (error) {
        handleServiceError(error, "Get Movie Reviews");
    }
};

// ======================================
// 2. GET SINGLE REVIEW
// Backend route needs to be configured
// ======================================
export const getReviewById = async (reviewId) => {
    try {
        const response = await api.get(`/reviews/${reviewId}`);

        return response.data;
    } catch (error) {
        handleServiceError(error, "Get Review");
    }
};

// ======================================
// 3. CREATE MOVIE REVIEW
// Backend: POST /reviews
// ======================================
export const createReview = async (reviewData) => {
    try {
        const response = await api.post("/reviews", {
            tmdb_movie_id: reviewData.movieId,
            title: reviewData.title,
            review: reviewData.review,
            rating: Number(reviewData.rating)
        });

        return response.data;
    } catch (error) {
        handleServiceError(error, "Create Review");
    }
};

// ======================================
// 4. UPDATE MOVIE REVIEW
// Backend: PUT /reviews/{reviewId}
// ======================================
export const updateReview = async (reviewId, reviewData) => {
    try {
        const response = await api.put(
            `/reviews/${reviewId}`,
            {
                title: reviewData.title,
                review:
                    reviewData.review ??
                    reviewData.review_text,
                rating: Number(reviewData.rating)
            }
        );

        return response.data;
    } catch (error) {
        handleServiceError(error, "Update Review");
    }
};

// ======================================
// 5. DELETE MOVIE REVIEW
// Backend: DELETE /reviews/{reviewId}
// ======================================
export const deleteReview = async (reviewId) => {
    try {
        const response = await api.delete(
            `/reviews/${reviewId}`
        );

        return response.data;
    } catch (error) {
        handleServiceError(error, "Delete Review");
    }
};

// ======================================
// 6. VOTE REVIEW AS HELPFUL
// Backend route needs to be configured
// ======================================
export const voteReviewHelpful = async (reviewId) => {
    try {
        const response = await api.post(
            `/reviews/${reviewId}/helpful`
        );

        return response.data;
    } catch (error) {
        handleServiceError(error, "Helpful Vote");
    }
};

// ======================================
// 7. GET LOGGED-IN USER REVIEWS
// Backend: GET /reviews/my-reviews
// ======================================
export const getMyReviews = async (page = 1) => {
    try {
        const response = await api.get(
            "/reviews/my-reviews",
            {
                params: { page }
            }
        );

        return response.data;
    } catch (error) {
        handleServiceError(error, "Get My Reviews");
    }
};
