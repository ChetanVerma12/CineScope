
import api from "./api";

// Fetch similar movies using TMDB movie ID
export const getSimilarMovies = async (movieId) => {
    const response = await api.get(`/movies/${movieId}/similar`);
    return response;
};
