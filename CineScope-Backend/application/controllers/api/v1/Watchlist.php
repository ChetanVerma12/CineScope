
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Watchlist extends CI_Controller
{
    public function __construct()
    {
        parent::__construct();

        // Load required dependencies
        $this->load->database();
        $this->load->library('jwt');
        $this->load->model('Watchlist_model');
    }

    /*
    |--------------------------------------------------------------------------
    | JSON Response
    |--------------------------------------------------------------------------
    */

    private function jsonResponse($status, $message, $data = null, $httpCode = 200)
    {
        $response = array(
            'status'  => $status,
            'message' => $message
        );

        if ($data !== null) {
            $response['data'] = $data;
        }

        return $this->output
            ->set_status_header($httpCode)
            ->set_content_type('application/json')
            ->set_output(json_encode($response));
    }

    /*
    |--------------------------------------------------------------------------
    | Get Authenticated User ID
    |--------------------------------------------------------------------------
    */

    private function getAuthenticatedUserId()
    {
        $authorization = $this->input->get_request_header(
            'Authorization',
            TRUE
        );

        if (empty($authorization)) {
            $this->jsonResponse(
                false,
                'Authorization token is required.',
                null,
                401
            );

            return false;
        }

        // Extract Bearer token
        if (!preg_match('/^Bearer\s+(.+)$/i', trim($authorization), $matches)) {
            $this->jsonResponse(
                false,
                'Invalid authorization header.',
                null,
                401
            );

            return false;
        }

        $token = trim($matches[1]);

        // Validate JWT token
        $decoded = $this->jwt->validateToken($token);

        if (!$decoded) {
            $this->jsonResponse(
                false,
                'Invalid or expired token.',
                null,
                401
            );

            return false;
        }

        if (
            !isset($decoded->sub) ||
            !ctype_digit((string) $decoded->sub) ||
            (int) $decoded->sub <= 0
        ) {
            $this->jsonResponse(
                false,
                'Invalid user information in token.',
                null,
                401
            );

            return false;
        }

        return (int) $decoded->sub;
    }

    /*
    |--------------------------------------------------------------------------
    | Read JSON Request Data
    |--------------------------------------------------------------------------
    */

    private function getRequestData()
    {
        $rawData = $this->input->raw_input_stream;

        if (empty($rawData)) {
            return array();
        }

        $data = json_decode($rawData, true);

        return is_array($data) ? $data : array();
    }

    /*
    |--------------------------------------------------------------------------
    | GET: Fetch User Watchlist
    |--------------------------------------------------------------------------
    |
    | GET /api/v1/user/watchlist
    |
    */

    public function index()
    {
        $userId = $this->getAuthenticatedUserId();

        if (!$userId) {
            return;
        }

        $watchlist = $this->Watchlist_model->getWatchlist($userId);

        return $this->jsonResponse(
            true,
            'Watchlist fetched successfully.',
            array(
                'watchlist' => $watchlist,
                'total' => count($watchlist)
            ),
            200
        );
    }

    /*
    |--------------------------------------------------------------------------
    | POST: Add Movie To Watchlist
    |--------------------------------------------------------------------------
    |
    | POST /api/v1/user/watchlist
    |
    | JSON:
    | {
    |     "tmdb_movie_id": 12345
    | }
    |
    */

    public function add()
    {
        $userId = $this->getAuthenticatedUserId();

        if (!$userId) {
            return;
        }

        $requestData = $this->getRequestData();

        $movieId = $requestData['tmdb_movie_id'] ?? null;

        // Validate movie ID
        if (
            !is_numeric($movieId) ||
            (int) $movieId <= 0 ||
            (string) (int) $movieId !== (string) $movieId
        ) {
            return $this->jsonResponse(
                false,
                'A valid TMDB movie ID is required.',
                null,
                400
            );
        }

        $movieId = (int) $movieId;

        // Add movie
        $result = $this->Watchlist_model->addToWatchlist(
            $userId,
            $movieId
        );

        if (!$result['success']) {
            return $this->jsonResponse(
                false,
                $result['message'],
                null,
                409
            );
        }

        return $this->jsonResponse(
            true,
            $result['message'],
            array(
                'watchlist_id' => $result['id'],
                'tmdb_movie_id' => $movieId
            ),
            201
        );
    }

    /*
    |--------------------------------------------------------------------------
    | DELETE: Remove Movie From Watchlist
    |--------------------------------------------------------------------------
    |
    | DELETE /api/v1/user/watchlist/{movie_id}
    |
    */

    public function remove($movieId = null)
    {
        $userId = $this->getAuthenticatedUserId();

        if (!$userId) {
            return;
        }

        // Validate movie ID
        if (
            !ctype_digit((string) $movieId) ||
            (int) $movieId <= 0
        ) {
            return $this->jsonResponse(
                false,
                'A valid TMDB movie ID is required.',
                null,
                400
            );
        }

        $movieId = (int) $movieId;

        $removed = $this->Watchlist_model->removeFromWatchlist(
            $userId,
            $movieId
        );

        if (!$removed) {
            return $this->jsonResponse(
                false,
                'Movie not found in your watchlist.',
                null,
                404
            );
        }

        return $this->jsonResponse(
            true,
            'Movie removed from watchlist successfully.',
            array(
                'tmdb_movie_id' => $movieId
            ),
            200
        );
    }
}
