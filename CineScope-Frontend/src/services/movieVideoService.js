
import api from "./api";

// Fetch movie trailers and videos from backend
export const getMovieVideos = async (movieId) => {
    const response = await api.get(`/movies/${movieId}/videos`);
    return response;
};
