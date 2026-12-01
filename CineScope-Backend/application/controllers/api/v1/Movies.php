
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Movies extends CI_Controller
{
    public function __construct()
    {
        parent::__construct();

        $this->load->library('tmdb');
    }

    /*
    |--------------------------------------------------------------------------
    | Common JSON Response
    |--------------------------------------------------------------------------
    */

    private function jsonResponse($data, $statusCode = 200)
    {
        return $this->output
            ->set_status_header($statusCode)
            ->set_content_type('application/json')
            ->set_output(json_encode($data));
    }

    /*
    |--------------------------------------------------------------------------
    | Common Movie List API Handler
    |--------------------------------------------------------------------------
    */

    private function fetchMovies($endpoint, $message)
    {
        try {

            $movies = $this->tmdb->get($endpoint, [
                'language' => 'en-US',
                'page' => 1
            ]);

            return $this->jsonResponse([
                'status' => true,
                'message' => $message,
                'data' => $movies['results'] ?? [],
                'meta' => [
                    'page' => $movies['page'] ?? 1,
                    'total_pages' => $movies['total_pages'] ?? 0,
                    'total_results' => $movies['total_results'] ?? 0
                ]
            ]);

        } catch (Exception $e) {

            log_message(
                'error',
                'TMDB Movie API Error: ' . $e->getMessage()
            );

            return $this->jsonResponse([
                'status' => false,
                'message' => 'Unable to fetch movies from TMDB.'
            ], 502);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | GET: /api/v1/movies/popular
    |--------------------------------------------------------------------------
    */

    public function popular()
    {
        return $this->fetchMovies(
            'movie/popular',
            'Popular movies fetched successfully.'
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET: /api/v1/movies/trending
    |--------------------------------------------------------------------------
    */

    public function trending()
    {
        return $this->fetchMovies(
            'trending/movie/day',
            'Trending movies fetched successfully.'
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET: /api/v1/movies/top-rated
    |--------------------------------------------------------------------------
    */

    public function top_rated()
    {
        return $this->fetchMovies(
            'movie/top_rated',
            'Top rated movies fetched successfully.'
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET: /api/v1/movies/upcoming
    |--------------------------------------------------------------------------
    */

    public function upcoming()
    {
        return $this->fetchMovies(
            'movie/upcoming',
            'Upcoming movies fetched successfully.'
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET: /api/v1/movies/search?query=batman&page=1
    |--------------------------------------------------------------------------
    */

    public function search()
    {
        $query = trim($this->input->get('query', TRUE));

        $page = (int) $this->input->get('page');

        if ($query === '') {
            return $this->jsonResponse([
                'status' => false,
                'message' => 'Movie search query is required.'
            ], 400);
        }

        if ($page < 1) {
            $page = 1;
        }

        try {

            $movies = $this->tmdb->get('search/movie', [
                'query' => $query,
                'language' => 'en-US',
                'page' => $page,
                'include_adult' => 'false'
            ]);

            return $this->jsonResponse([
                'status' => true,
                'message' => 'Movie search completed successfully.',
                'data' => $movies['results'] ?? [],
                'meta' => [
                    'query' => $query,
                    'page' => $movies['page'] ?? $page,
                    'total_pages' => $movies['total_pages'] ?? 0,
                    'total_results' => $movies['total_results'] ?? 0
                ]
            ]);

        } catch (Exception $e) {

            log_message(
                'error',
                'TMDB Movie Search Error: ' . $e->getMessage()
            );

            return $this->jsonResponse([
                'status' => false,
                'message' => 'Unable to search movies from TMDB.'
            ], 502);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | GET: /api/v1/movies/{id}
    |--------------------------------------------------------------------------
    */

    public function details($id = NULL)
    {
        $movieId = (int) $id;

        if ($movieId <= 0) {
            return $this->jsonResponse([
                'status' => false,
                'message' => 'Valid movie ID is required.'
            ], 400);
        }

        try {

            $movie = $this->tmdb->get(
                'movie/' . $movieId,
                [
                    'language' => 'en-US'
                ]
            );

            $credits = $this->tmdb->get(
                'movie/' . $movieId . '/credits',
                [
                    'language' => 'en-US'
                ]
            );

            $movie['credits'] = $credits;

            return $this->jsonResponse([
                'status' => true,
                'message' => 'Movie details fetched successfully.',
                'data' => $movie
            ]);

        } catch (Exception $e) {

            log_message(
                'error',
                'TMDB Movie Details Error: ' . $e->getMessage()
            );

            return $this->jsonResponse([
                'status' => false,
                'message' => 'Unable to fetch movie details from TMDB.'
            ], 502);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | GET: /api/v1/movies/{id}/videos
    |--------------------------------------------------------------------------
    */

    public function videos($id = NULL)
    {
        $movieId = (int) $id;

        if ($movieId <= 0) {
            return $this->jsonResponse([
                'status' => false,
                'message' => 'Valid movie ID is required.'
            ], 400);
        }

        try {

            $response = $this->tmdb->get(
                'movie/' . $movieId . '/videos',
                [
                    'language' => 'en-US'
                ]
            );

            $videos = $response['results'] ?? [];

            return $this->jsonResponse([
                'status' => true,
                'message' => 'Movie videos fetched successfully.',
                'data' => $videos
            ]);

        } catch (Exception $e) {

            log_message(
                'error',
                'TMDB Movie Videos Error: ' . $e->getMessage()
            );

            return $this->jsonResponse([
                'status' => false,
                'message' => 'Unable to fetch movie videos from TMDB.'
            ], 502);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | GET: /api/v1/movies/{id}/similar
    |--------------------------------------------------------------------------
    */

    public function similar($id = NULL)
    {
        $movieId = (int) $id;

        if ($movieId <= 0) {
            return $this->jsonResponse([
                'status' => false,
                'message' => 'Valid movie ID is required.'
            ], 400);
        }

        try {

            $response = $this->tmdb->get(
                'movie/' . $movieId . '/similar',
                [
                    'language' => 'en-US',
                    'page' => 1
                ]
            );

            return $this->jsonResponse([
                'status' => true,
                'message' => 'Similar movies fetched successfully.',
                'data' => $response['results'] ?? [],
                'meta' => [
                    'page' => $response['page'] ?? 1,
                    'total_pages' => $response['total_pages'] ?? 0,
                    'total_results' => $response['total_results'] ?? 0
                ]
            ]);

        } catch (Exception $e) {

            log_message(
                'error',
                'TMDB Similar Movies Error: ' . $e->getMessage()
            );

            return $this->jsonResponse([
                'status' => false,
                'message' => 'Unable to fetch similar movies from TMDB.'
            ], 502);
        }
    }
}
