import Hero from "../components/movie/Hero";
import TrendingMovies from "../components/movie/TrendingMovies";
import PopularMovies from "../components/movie/PopularMovies";
import TopRatedMovies from "../components/movie/TopRatedMovies";
import UpcomingMovies from "../components/movie/UpcomingMovies";

function Home() {
    return (
        <>
            <Hero />
            <TrendingMovies />
            <PopularMovies />
            <TopRatedMovies />
            <UpcomingMovies />
        </>
    );
}

export default Home;