
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Ratings extends CI_Controller
{
    public function __construct()
    {
        parent::__construct();

        $this->load->database();
        $this->load->library('jwt');
        $this->load->model('Ratings_model');
    }

    // Standard JSON response
    private function jsonResponse($statusCode, $success, $message, $data = null)
    {
        return $this->output
            ->set_status_header($statusCode)
            ->set_content_type('application/json')
            ->set_output(json_encode(array(
                'success' => $success,
                'message' => $message,
                'data' => $data
            )));
    }

    // Authenticate user using JWT
    private function getAuthenticatedUserId()
    {
        $headers = $this->input->request_headers();

        $authorization = '';

        foreach ($headers as $key => $value) {
            if (strtolower($key) === 'authorization') {
                $authorization = $value;
                break;
            }
        }

        if (empty($authorization) ||
            !preg_match('/Bearer\s+(\S+)/i', $authorization, $matches)) {
            return false;
        }

        try {
            $decoded = $this->jwt->validateToken($matches[1]);

            if (!$decoded || empty($decoded->sub)) {
                return false;
            }

            return (int) $decoded->sub;

        } catch (Exception $e) {
            return false;
        }
    }

    // Read JSON request body
    private function getRequestData()
    {
        $json = $this->input->raw_input_stream;
        $data = json_decode($json, true);

        return is_array($data) ? $data : array();
    }

    // GET: /api/v1/user/ratings
    public function index()
    {
        $userId = $this->getAuthenticatedUserId();

        if (!$userId) {
            return $this->jsonResponse(
                401,
                false,
                'Unauthorized. Please login first.'
            );
        }

        $ratings = $this->Ratings_model->getRatings($userId);

        return $this->jsonResponse(
            200,
            true,
            'Ratings fetched successfully.',
            $ratings
        );
    }

    // POST: /api/v1/user/ratings
    public function save()
    {
        $userId = $this->getAuthenticatedUserId();

        if (!$userId) {
            return $this->jsonResponse(
                401,
                false,
                'Unauthorized. Please login first.'
            );
        }

        $data = $this->getRequestData();

        $movieId = isset($data['tmdb_movie_id'])
            ? $data['tmdb_movie_id']
            : null;

        $rating = isset($data['rating'])
            ? $data['rating']
            : null;

        if (
            !is_numeric($movieId) ||
            (int) $movieId <= 0 ||
            (string) $movieId !== (string) (int) $movieId
        ) {
            return $this->jsonResponse(
                400,
                false,
                'A valid TMDB movie ID is required.'
            );
        }

        if (
            !is_numeric($rating) ||
            !is_finite((float) $rating) ||
            (float) $rating < 0.5 ||
            (float) $rating > 10 ||
            fmod((float) $rating, 0.5) != 0
        ) {
            return $this->jsonResponse(
                400,
                false,
                'Rating must be between 0.5 and 10 in 0.5 increments.'
            );
        }

        $result = $this->Ratings_model->saveRating(
            $userId,
            (int) $movieId,
            (float) $rating
        );

        if (!$result) {
            return $this->jsonResponse(
                500,
                false,
                'Unable to save rating.'
            );
        }

        $savedRating = $this->Ratings_model->getMovieRating(
            $userId,
            (int) $movieId
        );

        return $this->jsonResponse(
            200,
            true,
            'Rating saved successfully.',
            $savedRating
        );
    }

    // DELETE: /api/v1/user/ratings/{movie_id}
    public function remove($movieId = null)
    {
        $userId = $this->getAuthenticatedUserId();

        if (!$userId) {
            return $this->jsonResponse(
                401,
                false,
                'Unauthorized. Please login first.'
            );
        }

        if (
            !is_numeric($movieId) ||
            (int) $movieId <= 0 ||
            (string) $movieId !== (string) (int) $movieId
        ) {
            return $this->jsonResponse(
                400,
                false,
                'A valid TMDB movie ID is required.'
            );
        }

        $existingRating = $this->Ratings_model->getMovieRating(
            $userId,
            (int) $movieId
        );

        if (!$existingRating) {
            return $this->jsonResponse(
                404,
                false,
                'Rating not found.'
            );
        }

        $result = $this->Ratings_model->removeRating(
            $userId,
            (int) $movieId
        );

        if (!$result) {
            return $this->jsonResponse(
                500,
                false,
                'Unable to delete rating.'
            );
        }

        return $this->jsonResponse(
            200,
            true,
            'Rating deleted successfully.'
        );
    }
}
