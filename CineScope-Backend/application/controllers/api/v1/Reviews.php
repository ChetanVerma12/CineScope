
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Reviews extends CI_Controller
{
    public function __construct()
    {
        parent::__construct();

        $this->load->model('Reviews_model');
        $this->load->library('jwt');
    }

    // Common JSON Response
    private function jsonResponse($status, $message, $data = array(), $httpCode = 200)
    {
        return $this->output
            ->set_status_header($httpCode)
            ->set_content_type('application/json')
            ->set_output(json_encode(array(
                'status'  => $status,
                'message' => $message,
                'data'    => $data
            )));
    }

    // Get authenticated user ID from JWT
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

        if (!preg_match('/Bearer\s+(\S+)/i', $authorization, $matches)) {
            return false;
        }

        $decoded = $this->jwt->validateToken($matches[1]);

        if (!$decoded || empty($decoded->sub)) {
            return false;
        }

        return (int) $decoded->sub;
    }

    // Read JSON request body
    private function getRequestData()
    {
        $data = json_decode($this->input->raw_input_stream, true);

        return is_array($data) ? $data : array();
    }

    // Validate rating (0.5 to 10, increments of 0.5)
    private function isValidRating($rating)
    {
        if (!is_numeric($rating)) {
            return false;
        }

        $rating = (float) $rating;

        return $rating >= 0.5
            && $rating <= 10
            && abs(($rating * 2) - round($rating * 2)) < 0.00001;
    }

    /*
    |--------------------------------------------------------------------------
    | CREATE REVIEW
    | POST /api/v1/reviews
    |--------------------------------------------------------------------------
    */
    public function create()
    {
        $user_id = $this->getAuthenticatedUserId();

        if (!$user_id) {
            return $this->jsonResponse(
                false,
                'Unauthorized. Please login first.',
                array(),
                401
            );
        }

        $input = $this->getRequestData();

        $movie_id = isset($input['tmdb_movie_id'])
            ? (int) $input['tmdb_movie_id'] : 0;

        $title = isset($input['title'])
            ? trim($input['title']) : '';

        $review = isset($input['review'])
            ? trim($input['review']) : '';

        $rating = isset($input['rating'])
            ? $input['rating'] : null;

        $spoiler = isset($input['contains_spoiler'])
            ? (int) $input['contains_spoiler'] : 0;

        // Validate movie ID
        if ($movie_id <= 0) {
            return $this->jsonResponse(
                false,
                'Valid movie ID is required.',
                array(),
                400
            );
        }

        // Validate review title
        if ($title === '' || strlen($title) > 200) {
            return $this->jsonResponse(
                false,
                'Review title is required and must not exceed 200 characters.',
                array(),
                400
            );
        }

        // Validate review description
        if ($review === '') {
            return $this->jsonResponse(
                false,
                'Review description is required.',
                array(),
                400
            );
        }

        // Validate rating
        if (!$this->isValidRating($rating)) {
            return $this->jsonResponse(
                false,
                'Rating must be between 0.5 and 10 in 0.5 increments.',
                array(),
                400
            );
        }

        // Validate spoiler value
        if (!in_array($spoiler, array(0, 1), true)) {
            return $this->jsonResponse(
                false,
                'Invalid spoiler value.',
                array(),
                400
            );
        }

        $data = array(
            'user_id'          => $user_id,
            'tmdb_movie_id'    => $movie_id,
            'title'            => $title,
            'review'           => $review,
            'rating'           => (float) $rating,
            'contains_spoiler' => $spoiler,
            'status'           => 'pending'
        );

        $review_id = $this->Reviews_model->create_review($data);

        if (!$review_id) {
            return $this->jsonResponse(
                false,
                'Unable to create review.',
                array(),
                500
            );
        }

        return $this->jsonResponse(
            true,
            'Review submitted successfully. Pending admin approval.',
            array('review_id' => $review_id),
            201
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET MOVIE REVIEWS
    | GET /api/v1/movies/{id}/reviews
    |--------------------------------------------------------------------------
    */
    public function movie_reviews($movieId = NULL)
    {
        $movieId = (int) $movieId;

        if ($movieId <= 0) {
            return $this->jsonResponse(
                false,
                'Valid movie ID is required.',
                array(),
                400
            );
        }

        $page = max(1, (int) $this->input->get('page'));
        $limit = 20;
        $offset = ($page - 1) * $limit;

        try {
            $reviews = $this->Reviews_model->get_movie_reviews(
                $movieId,
                $limit,
                $offset
            );

            $total = $this->Reviews_model->count_movie_reviews($movieId);

            return $this->jsonResponse(
                true,
                'Movie reviews fetched successfully.',
                array(
                    'reviews' => $reviews,
                    'pagination' => array(
                        'movie_id'    => $movieId,
                        'current_page' => $page,
                        'per_page'    => $limit,
                        'total'       => $total,
                        'total_pages' => (int) ceil($total / $limit)
                    )
                )
            );

        } catch (Exception $e) {
            log_message(
                'error',
                'Movie Reviews API Error: ' . $e->getMessage()
            );

            return $this->jsonResponse(
                false,
                'Unable to fetch movie reviews.',
                array(),
                500
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | GET USER REVIEWS
    | GET /api/v1/reviews
    |--------------------------------------------------------------------------
    */
    public function index()
    {
        return $this->my_reviews();
    }

    /*
    |--------------------------------------------------------------------------
    | GET MY REVIEWS
    | GET /api/v1/reviews/my-reviews
    |--------------------------------------------------------------------------
    */
    public function my_reviews()
    {
        $user_id = $this->getAuthenticatedUserId();

        if (!$user_id) {
            return $this->jsonResponse(
                false,
                'Unauthorized. Please login first.',
                array(),
                401
            );
        }

        $page = max(1, (int) $this->input->get('page'));

        $limit = 10;
        $offset = ($page - 1) * $limit;

        $reviews = $this->Reviews_model->get_my_reviews(
            $user_id,
            $limit,
            $offset
        );

        $total = $this->Reviews_model->count_my_reviews($user_id);

        return $this->jsonResponse(
            true,
            'Your reviews fetched successfully.',
            array(
                'reviews' => $reviews,
                'pagination' => array(
                    'current_page' => $page,
                    'per_page'    => $limit,
                    'total'       => $total,
                    'total_pages' => (int) ceil($total / $limit)
                )
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE REVIEW
    | PUT /api/v1/reviews/{id}
    |--------------------------------------------------------------------------
    */
    public function update($reviewId = NULL)
    {
        $user_id = $this->getAuthenticatedUserId();

        if (!$user_id) {
            return $this->jsonResponse(
                false,
                'Unauthorized. Please login first.',
                array(),
                401
            );
        }

        $reviewId = (int) $reviewId;

        $existing = $this->Reviews_model->get_review_by_id($reviewId);

        if (!$existing) {
            return $this->jsonResponse(
                false,
                'Review not found.',
                array(),
                404
            );
        }

        if ((int) $existing['user_id'] !== $user_id) {
            return $this->jsonResponse(
                false,
                'You cannot update this review.',
                array(),
                403
            );
        }

        $input = $this->getRequestData();

        $title = isset($input['title'])
            ? trim($input['title']) : $existing['title'];

        $review = isset($input['review'])
            ? trim($input['review']) : $existing['review'];

        $rating = isset($input['rating'])
            ? $input['rating'] : $existing['rating'];

        $spoiler = isset($input['contains_spoiler'])
            ? (int) $input['contains_spoiler']
            : (int) $existing['contains_spoiler'];

        // Validate title and review
        if ($title === '' || strlen($title) > 200 || $review === '') {
            return $this->jsonResponse(
                false,
                'Valid review title and description are required.',
                array(),
                400
            );
        }

        // Validate rating
        if (!$this->isValidRating($rating)) {
            return $this->jsonResponse(
                false,
                'Invalid rating.',
                array(),
                400
            );
        }

        // Validate spoiler
        if (!in_array($spoiler, array(0, 1), true)) {
            return $this->jsonResponse(
                false,
                'Invalid spoiler value.',
                array(),
                400
            );
        }

        $updated = $this->Reviews_model->update_review(
            $reviewId,
            $user_id,
            array(
                'title'            => $title,
                'review'           => $review,
                'rating'           => (float) $rating,
                'contains_spoiler' => $spoiler,
                'status'           => 'pending'
            )
        );

        if (!$updated) {
            return $this->jsonResponse(
                false,
                'Unable to update review.',
                array(),
                500
            );
        }

        return $this->jsonResponse(
            true,
            'Review updated successfully. Pending admin approval.',
            array('review_id' => $reviewId)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | DELETE REVIEW
    | DELETE /api/v1/reviews/{id}
    |--------------------------------------------------------------------------
    */
    public function delete($reviewId = NULL)
    {
        $user_id = $this->getAuthenticatedUserId();

        if (!$user_id) {
            return $this->jsonResponse(
                false,
                'Unauthorized. Please login first.',
                array(),
                401
            );
        }

        $reviewId = (int) $reviewId;

        $existing = $this->Reviews_model->get_review_by_id($reviewId);

        if (!$existing) {
            return $this->jsonResponse(
                false,
                'Review not found.',
                array(),
                404
            );
        }

        if ((int) $existing['user_id'] !== $user_id) {
            return $this->jsonResponse(
                false,
                'You cannot delete this review.',
                array(),
                403
            );
        }

        $deleted = $this->Reviews_model->delete_review(
            $reviewId,
            $user_id
        );

        if (!$deleted) {
            return $this->jsonResponse(
                false,
                'Unable to delete review.',
                array(),
                500
            );
        }

        return $this->jsonResponse(
            true,
            'Review deleted successfully.',
            array('review_id' => $reviewId)
        );
    }
}
