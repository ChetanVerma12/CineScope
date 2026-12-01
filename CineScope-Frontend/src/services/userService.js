
import api from "./api";

// ======================================
// COMMON ERROR HANDLER
// ======================================
const handleServiceError = (error, serviceName) => {
    console.error(`${serviceName} Error:`, error);
    throw error;
};

// ======================================
// 1. GET USER PROFILE WITH ACTIVITY
// Backend: GET /user/profile
// ======================================
export const getUserProfile = async () => {
    try {
        const response = await api.get("/user/profile");
        return response.data;
    } catch (error) {
        handleServiceError(error, "Get Profile");
    }
};

// ======================================
// 2. UPDATE USER PROFILE
// Backend: PUT /user/profile
// ======================================
export const updateUserProfile = async (profileData) => {
    try {
        const response = await api.put(
            "/user/profile",
            profileData
        );

        return response.data;
    } catch (error) {
        handleServiceError(error, "Update Profile");
    }
};

// ======================================
// 3. UPLOAD PROFILE IMAGE
// Backend: POST /user/profile/image
// ======================================
export const uploadProfileImage = async (imageFile) => {
    try {
        const formData = new FormData();

        formData.append("profile_image", imageFile);

        const response = await api.post(
            "/user/profile/image",
            formData
        );

        return response.data;
    } catch (error) {
        handleServiceError(error, "Upload Profile Image");
    }
};

// ======================================
// 4. GET WATCHLIST
// ======================================
export const getWatchlist = async () => {
    try {
        const response = await api.get("/user/watchlist");
        return response.data;
    } catch (error) {
        handleServiceError(error, "Get Watchlist");
    }
};

// ======================================
// 5. ADD MOVIE TO WATCHLIST
// ======================================
export const addToWatchlist = async (movieId) => {
    try {
        const response = await api.post("/user/watchlist", {
            tmdb_movie_id: movieId
        });

        return response.data;
    } catch (error) {
        handleServiceError(error, "Add Watchlist");
    }
};

// ======================================
// 6. REMOVE MOVIE FROM WATCHLIST
// ======================================
export const removeFromWatchlist = async (movieId) => {
    try {
        const response = await api.delete(
            `/user/watchlist/${movieId}`
        );

        return response.data;
    } catch (error) {
        handleServiceError(error, "Remove Watchlist");
    }
};

// ======================================
// 7. GET FAVOURITES
// ======================================
export const getFavourites = async () => {
    try {
        const response = await api.get("/user/favourites");
        return response.data;
    } catch (error) {
        handleServiceError(error, "Get Favourites");
    }
};

// ======================================
// 8. ADD MOVIE TO FAVOURITES
// ======================================
export const addToFavourites = async (movieId) => {
    try {
        const response = await api.post("/user/favourites", {
            tmdb_movie_id: movieId
        });

        return response.data;
    } catch (error) {
        handleServiceError(error, "Add Favourite");
    }
};

// ======================================
// 9. REMOVE MOVIE FROM FAVOURITES
// ======================================
export const removeFromFavourites = async (movieId) => {
    try {
        const response = await api.delete(
            `/user/favourites/${movieId}`
        );

        return response.data;
    } catch (error) {
        handleServiceError(error, "Remove Favourite");
    }
};

// ======================================
// 10. GET USER RATINGS
// ======================================
export const getUserRatings = async () => {
    try {
        const response = await api.get("/user/ratings");
        return response.data;
    } catch (error) {
        handleServiceError(error, "Get Ratings");
    }
};

// ======================================
// 11. ADD OR UPDATE MOVIE RATING
// ======================================
export const submitMovieRating = async (movieId, rating) => {
    try {
        const response = await api.post("/user/ratings", {
            tmdb_movie_id: movieId,
            rating: rating
        });

        return response.data;
    } catch (error) {
        handleServiceError(error, "Submit Rating");
    }
};

// ======================================
// 12. DELETE USER RATING
// ======================================
export const deleteMovieRating = async (movieId) => {
    try {
        const response = await api.delete(
            `/user/ratings/${movieId}`
        );

        return response.data;
    } catch (error) {
        handleServiceError(error, "Delete Rating");
    }
};
