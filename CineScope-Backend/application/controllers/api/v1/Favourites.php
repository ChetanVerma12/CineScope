
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Favourites extends CI_Controller
{
    public function __construct()
    {
        parent::__construct();

        $this->load->database();
        $this->load->library('jwt');
        $this->load->model('Favourites_model');
    }

    // Standard JSON response
    private function jsonResponse($status, $message, $data = [], $httpCode = 200)
    {
        return $this->output
            ->set_status_header($httpCode)
            ->set_content_type('application/json')
            ->set_output(json_encode([
                'status'  => $status,
                'message' => $message,
                'data'    => $data
            ]));
    }

    // Get authenticated user ID from JWT
    private function getAuthenticatedUserId()
    {
        $authorization = $this->input->get_request_header(
            'Authorization',
            TRUE
        );

        if (!$authorization || !preg_match('/^Bearer\s+(.+)$/i', $authorization, $matches)) {
            $this->jsonResponse(
                false,
                'Authorization token is missing.',
                [],
                401
            );

            return false;
        }

        try {
            $decoded = $this->jwt->validateToken($matches[1]);

            $userId = $decoded->sub ?? null;

            if (!$userId || !is_numeric($userId)) {
                $this->jsonResponse(
                    false,
                    'Invalid authentication token.',
                    [],
                    401
                );

                return false;
            }

            return (int) $userId;

        } catch (Exception $e) {
            $this->jsonResponse(
                false,
                'Invalid or expired authentication token.',
                [],
                401
            );

            return false;
        }
    }

    // Read JSON request body
    private function getRequestData()
    {
        $json = json_decode($this->input->raw_input_stream, true);

        if (is_array($json)) {
            return $json;
        }

        return $this->input->post(NULL, TRUE) ?: [];
    }

    // GET: Fetch all favourites
    public function index()
    {
        $userId = $this->getAuthenticatedUserId();

        if ($userId === false) {
            return;
        }

        $favourites = $this->Favourites_model->getFavourites($userId);

        return $this->jsonResponse(
            true,
            'Favourites fetched successfully.',
            [
                'favourites' => $favourites,
                'total' => count($favourites)
            ]
        );
    }

    // POST: Add movie to favourites
    public function add()
    {
        $userId = $this->getAuthenticatedUserId();

        if ($userId === false) {
            return;
        }

        $requestData = $this->getRequestData();

        $movieId = $requestData['tmdb_movie_id'] ?? null;

        if (
            $movieId === null ||
            !filter_var($movieId, FILTER_VALIDATE_INT) ||
            (int) $movieId <= 0
        ) {
            return $this->jsonResponse(
                false,
                'A valid tmdb_movie_id is required.',
                [],
                400
            );
        }

        $result = $this->Favourites_model->addToFavourites(
            $userId,
            (int) $movieId
        );

        if (!$result['success']) {
            return $this->jsonResponse(
                false,
                $result['message'],
                [],
                409
            );
        }

        return $this->jsonResponse(
            true,
            $result['message'],
            [
                'favourite_id' => $result['favourite_id'],
                'tmdb_movie_id' => (int) $movieId
            ],
            201
        );
    }

    // DELETE: Remove movie from favourites
    public function remove($movieId)
    {
        $userId = $this->getAuthenticatedUserId();

        if ($userId === false) {
            return;
        }

        if (
            !filter_var($movieId, FILTER_VALIDATE_INT) ||
            (int) $movieId <= 0
        ) {
            return $this->jsonResponse(
                false,
                'Invalid movie ID.',
                [],
                400
            );
        }

        $removed = $this->Favourites_model->removeFromFavourites(
            $userId,
            (int) $movieId
        );

        if (!$removed) {
            return $this->jsonResponse(
                false,
                'Movie not found in your favourites.',
                [],
                404
            );
        }

        return $this->jsonResponse(
            true,
            'Movie removed from favourites successfully.',
            [
                'tmdb_movie_id' => (int) $movieId
            ]
        );
    }
}
