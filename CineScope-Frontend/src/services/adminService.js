
import api from "./api";

// ======================================
// 1. ADMIN DASHBOARD
// ======================================
export const getAdminDashboard = async () => {
    try {
        const response = await api.get("/admin/dashboard");
        return response.data;
    } catch (error) {
        console.error("Admin Dashboard Error:", error);
        throw error;
    }
};

// ======================================
// 2. GET ALL USERS
// ======================================
export const getAllUsers = async (page = 1, search = "") => {
    try {
        const response = await api.get("/admin/users", {
            params: {
                page,
                search,
            },
        });

        return response.data;
    } catch (error) {
        console.error("Get Users Error:", error);
        throw error;
    }
};

// ======================================
// 3. GET SINGLE USER
// ======================================
export const getAdminUserById = async (userId) => {
    try {
        const response = await api.get(`/admin/users/${userId}`);
        return response.data;
    } catch (error) {
        console.error("Get User Error:", error);
        throw error;
    }
};

// ======================================
// 4. UPDATE USER STATUS
// ======================================
export const updateUserStatus = async (userId, status) => {
    try {
        const response = await api.patch(
            `/admin/users/${userId}/status`,
            { status }
        );

        return response.data;
    } catch (error) {
        console.error("Update User Status Error:", error);
        throw error;
    }
};

// ======================================
// 5. DELETE USER
// ======================================
export const deleteAdminUser = async (userId) => {
    try {
        const response = await api.delete(`/admin/users/${userId}`);
        return response.data;
    } catch (error) {
        console.error("Delete User Error:", error);
        throw error;
    }
};

// ======================================
// 6. GET ADMIN MOVIES
// ======================================
export const getAdminMovies = async (page = 1, search = "") => {
    try {
        const response = await api.get("/admin/movies", {
            params: {
                page,
                search,
            },
        });

        return response.data;
    } catch (error) {
        console.error("Get Admin Movies Error:", error);
        throw error;
    }
};

// ======================================
// 7. GET ADMIN RATINGS
// ======================================
export const getAdminRatings = async (page = 1, search = "") => {
    try {
        const response = await api.get("/admin/ratings", {
            params: {
                page,
                search,
            },
        });

        return response.data;
    } catch (error) {
        console.error("Get Admin Ratings Error:", error);
        throw error;
    }
};

// ======================================
// 8. DELETE USER RATING
// ======================================
export const deleteAdminRating = async (ratingId) => {
    try {
        const response = await api.delete(
            `/admin/ratings/${ratingId}`
        );

        return response.data;
    } catch (error) {
        console.error("Delete Admin Rating Error:", error);
        throw error;
    }
};

// ======================================
// 9. GET ADMIN REVIEWS
// ======================================
export const getAdminReviews = async (
    page = 1,
    search = "",
    status = "All"
) => {
    try {
        const params = {
            page,
            search,
        };

        // All Status par status parameter send nahi hoga
        if (status && status.toLowerCase() !== "all") {
            params.status = status.toLowerCase();
        }

        const response = await api.get("/admin/reviews", {
            params,
        });

        return response.data;
    } catch (error) {
        console.error("Get Admin Reviews Error:", error);
        throw error;
    }
};

// ======================================
// 10. APPROVE REVIEW
// ======================================
export const approveAdminReview = async (reviewId) => {
    try {
        const response = await api.put(
            `/admin/reviews/${reviewId}/approve`
        );

        return response.data;
    } catch (error) {
        console.error("Approve Review Error:", error);
        throw error;
    }
};

// ======================================
// 11. REJECT REVIEW
// ======================================
export const rejectAdminReview = async (reviewId) => {
    try {
        const response = await api.put(
            `/admin/reviews/${reviewId}/reject`
        );

        return response.data;
    } catch (error) {
        console.error("Reject Review Error:", error);
        throw error;
    }
};

// ======================================
// 12. UPDATE REVIEW STATUS
// ======================================
export const updateReviewStatus = async (reviewId, status) => {
    try {
        const normalizedStatus = status.toLowerCase();

        if (normalizedStatus === "approved") {
            return await approveAdminReview(reviewId);
        }

        if (normalizedStatus === "rejected") {
            return await rejectAdminReview(reviewId);
        }

        throw new Error("Invalid review status.");
    } catch (error) {
        console.error("Update Review Status Error:", error);
        throw error;
    }
};

// ======================================
// 13. DELETE ADMIN REVIEW
// ======================================
export const deleteAdminReview = async (reviewId) => {
    try {
        const response = await api.delete(
            `/admin/reviews/${reviewId}`
        );

        return response.data;
    } catch (error) {
        console.error("Delete Admin Review Error:", error);
        throw error;
    }
};
