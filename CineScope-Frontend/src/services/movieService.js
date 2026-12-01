
import api from "./api";

// 1. Get Trending Movies
export const getTrendingMovies = async () => {
    try {
        const response = await api.get("/movies/trending");
        return response.data;
    } catch (error) {
        console.error("Trending Movies Error:", error);
        throw error;
    }
};

// 2. Get Popular Movies
export const getPopularMovies = async () => {
    try {
        const response = await api.get("/movies/popular");
        return response.data;
    } catch (error) {
        console.error("Popular Movies Error:", error);
        throw error;
    }
};

// 3. Get Top Rated Movies
export const getTopRatedMovies = async () => {
    try {
        const response = await api.get("/movies/top-rated");
        return response.data;
    } catch (error) {
        console.error("Top Rated Movies Error:", error);
        throw error;
    }
};

// 4. Get Upcoming Movies
export const getUpcomingMovies = async () => {
    try {
        const response = await api.get("/movies/upcoming");
        return response.data;
    } catch (error) {
        console.error("Upcoming Movies Error:", error);
        throw error;
    }
};

// 5. Search Movies
export const searchMovies = async (query, page = 1) => {
    try {
        const response = await api.get("/movies/search", {
            params: {
                query: query,
                page: page,
            },
        });

        return response.data;
    } catch (error) {
        console.error("Movie Search Error:", error);
        throw error;
    }
};

// 6. Get Movie Details
export const getMovieDetails = async (movieId) => {
    try {
        const response = await api.get(`/movies/${movieId}`);
        return response.data;
    } catch (error) {
        console.error("Movie Details Error:", error);
        throw error;
    }
};
