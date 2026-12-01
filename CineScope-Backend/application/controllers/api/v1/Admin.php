
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Admin extends CI_Controller
{
    public function __construct()
    {
        parent::__construct();

        $this->load->database();
        $this->load->model('Admin_model');
        $this->load->library('jwt');
    }

    /*
    |--------------------------------------------------------------------------
    | COMMON JSON RESPONSE
    |--------------------------------------------------------------------------
    */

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

    /*
    |--------------------------------------------------------------------------
    | ADMIN LOGIN
    |--------------------------------------------------------------------------
    */

    public function login()
    {
        if ($this->input->method(TRUE) !== 'POST') {
            return $this->jsonResponse(false, 'Method not allowed.', array(), 405);
        }

        $input = json_decode($this->input->raw_input_stream, true);

        if (!is_array($input)) {
            $input = array();
        }

        $email = isset($input['email']) ? trim($input['email']) : '';
        $password = isset($input['password']) ? $input['password'] : '';

        if (
            $email === '' ||
            !filter_var($email, FILTER_VALIDATE_EMAIL) ||
            !is_string($password) ||
            $password === ''
        ) {
            return $this->jsonResponse(
                false,
                'Valid email and password are required.',
                array(),
                400
            );
        }

        $admin = $this->Admin_model->get_admin_by_email($email);

        if (!$admin || !password_verify($password, $admin['password'])) {
            return $this->jsonResponse(
                false,
                'Invalid email or password.',
                array(),
                401
            );
        }

        if ($admin['status'] !== 'active') {
            return $this->jsonResponse(
                false,
                'Your admin account is blocked.',
                array(),
                403
            );
        }

        $token = $this->jwt->generateToken($admin['id'], 'admin');

        return $this->jsonResponse(
            true,
            'Admin login successful.',
            array(
                'admin' => array(
                    'id'    => (int) $admin['id'],
                    'name'  => $admin['name'],
                    'email' => $admin['email']
                ),
                'access_token' => $token,
                'token_type' => 'Bearer'
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET AUTHENTICATED ADMIN
    |--------------------------------------------------------------------------
    */

    private function getAuthenticatedAdmin()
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
            return FALSE;
        }

        $decoded = $this->jwt->validateToken($matches[1]);

        if (
            !$decoded ||
            empty($decoded->sub) ||
            empty($decoded->role) ||
            strtolower($decoded->role) !== 'admin'
        ) {
            return FALSE;
        }

        $adminId = (int) $decoded->sub;

        $admin = $this->db
            ->where('id', $adminId)
            ->where('status', 'active')
            ->get('admins')
            ->row_array();

        if (!$admin) {
            return FALSE;
        }

        return $admin;
    }

    /*
    |--------------------------------------------------------------------------
    | ADMIN AUTHORIZATION CHECK
    |--------------------------------------------------------------------------
    */

    private function authorizeAdmin()
    {
        $admin = $this->getAuthenticatedAdmin();

        if (!$admin) {
            $this->jsonResponse(
                false,
                'Unauthorized. Admin access required.',
                array(),
                401
            );

            return FALSE;
        }

        return $admin;
    }

    /*
    |--------------------------------------------------------------------------
    | GET LOGGED-IN ADMIN PROFILE
    |--------------------------------------------------------------------------
    */

    public function me()
    {
        $admin = $this->authorizeAdmin();

        if (!$admin) {
            return;
        }

        return $this->jsonResponse(
            true,
            'Admin profile fetched successfully.',
            array(
                'admin' => array(
                    'id' => (int) $admin['id'],
                    'name' => $admin['name'],
                    'email' => $admin['email']
                )
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | ADMIN DASHBOARD
    |--------------------------------------------------------------------------
    */

    public function dashboard()
    {
        $admin = $this->authorizeAdmin();

        if (!$admin) {
            return;
        }

        $statistics = $this->Admin_model->get_dashboard_statistics();
        $recentUsers = $this->Admin_model->get_recent_users(4);
        $recentReviews = $this->Admin_model->get_recent_reviews(3);

        return $this->jsonResponse(
            true,
            'Admin dashboard data fetched successfully.',
            array(
                'statistics' => $statistics,
                'recent_users' => $recentUsers,
                'recent_reviews' => $recentReviews
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET ALL USERS
    |--------------------------------------------------------------------------
    */

    public function users()
    {
        $admin = $this->authorizeAdmin();

        if (!$admin) {
            return;
        }

        $search = trim((string) $this->input->get('search'));

        $page = max(1, (int) $this->input->get('page'));

        $limit = (int) $this->input->get('limit');

        if ($limit <= 0) {
            $limit = 10;
        }

        $limit = min($limit, 100);
        $offset = ($page - 1) * $limit;

        $users = $this->Admin_model->get_all_users(
            $limit,
            $offset,
            $search
        );

        $total = $this->Admin_model->count_users($search);

        return $this->jsonResponse(
            true,
            'Users fetched successfully.',
            array(
                'users' => $users,
                'pagination' => array(
                    'current_page' => $page,
                    'per_page' => $limit,
                    'total' => $total,
                    'total_pages' => (int) ceil($total / $limit)
                )
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE USER STATUS
    |--------------------------------------------------------------------------
    */

    public function update_user_status($userId = NULL)
    {
        $admin = $this->authorizeAdmin();

        if (!$admin) {
            return;
        }

        $userId = (int) $userId;

        if ($userId <= 0) {
            return $this->jsonResponse(
                false,
                'Valid user ID is required.',
                array(),
                400
            );
        }

        $input = json_decode($this->input->raw_input_stream, true);

        if (!is_array($input)) {
            $input = array();
        }

        $status = isset($input['status'])
            ? strtolower(trim($input['status']))
            : '';

        if (!in_array($status, array('active', 'blocked'), true)) {
            return $this->jsonResponse(
                false,
                'Status must be active or blocked.',
                array(),
                400
            );
        }

        $user = $this->Admin_model->get_user_by_id($userId);

        if (!$user) {
            return $this->jsonResponse(
                false,
                'User not found.',
                array(),
                404
            );
        }

        if ($user['status'] === $status) {
            return $this->jsonResponse(
                true,
                'User status is already ' . $status . '.',
                array(
                    'user_id' => $userId,
                    'status' => $status
                )
            );
        }

        $updated = $this->Admin_model->update_user_status(
            $userId,
            $status
        );

        if (!$updated) {
            return $this->jsonResponse(
                false,
                'Unable to update user status.',
                array(),
                500
            );
        }

        return $this->jsonResponse(
            true,
            'User status updated successfully.',
            array(
                'user_id' => $userId,
                'status' => $status
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET ALL RATINGS
    | GET /api/v1/admin/ratings
    |--------------------------------------------------------------------------
    */

    public function ratings()
    {
        $admin = $this->authorizeAdmin();

        if (!$admin) {
            return;
        }

        // Search by user name, email, or TMDB movie ID
        $search = trim((string) $this->input->get('search'));

        // Pagination
        $page = max(1, (int) $this->input->get('page'));

        $limit = (int) $this->input->get('limit');

        if ($limit <= 0) {
            $limit = 10;
        }

        $limit = min($limit, 100);
        $offset = ($page - 1) * $limit;

        // Fetch ratings
        $ratings = $this->Admin_model->get_all_ratings(
            $limit,
            $offset,
            $search
        );

        // Count matching ratings
        $total = $this->Admin_model->count_ratings($search);

        // Overall rating statistics
        $statistics = $this->Admin_model->get_rating_statistics();

        return $this->jsonResponse(
            true,
            'Ratings fetched successfully.',
            array(
                'ratings' => $ratings,
                'statistics' => $statistics,
                'pagination' => array(
                    'current_page' => $page,
                    'per_page' => $limit,
                    'total' => $total,
                    'total_pages' => (int) ceil($total / $limit)
                )
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET ALL REVIEWS
    |--------------------------------------------------------------------------
    */

   
public function reviews()
{
    $admin = $this->authorizeAdmin();

    if (!$admin) {
        return;
    }

    // Search keyword
    $search = trim((string) $this->input->get('search'));

    // Status filter
    $status = trim((string) $this->input->get('status'));

    $allowedStatuses = array(
        '',
        'pending',
        'approved',
        'rejected'
    );

    if (!in_array($status, $allowedStatuses, true)) {
        return $this->jsonResponse(
            false,
            'Invalid review status.',
            array(),
            400
        );
    }

    // Pagination
    $page = max(1, (int) $this->input->get('page'));

    $limit = (int) $this->input->get('limit');

    if ($limit <= 0) {
        $limit = 10;
    }

    $limit = min($limit, 100);
    $offset = ($page - 1) * $limit;

    $filterStatus = $status !== '' ? $status : NULL;

    // Fetch filtered reviews
    $reviews = $this->Admin_model->get_all_reviews(
        $limit,
        $offset,
        $filterStatus,
        $search
    );

    // Count matching reviews
    $total = $this->Admin_model->count_reviews(
        $filterStatus,
        $search
    );

    return $this->jsonResponse(
        true,
        'Reviews fetched successfully.',
        array(
            'reviews' => $reviews,
            'pagination' => array(
                'current_page' => $page,
                'per_page' => $limit,
                'total' => $total,
                'total_pages' => (int) ceil($total / $limit)
            )
        )
    );
}


    /*
    |--------------------------------------------------------------------------
    | APPROVE REVIEW
    |--------------------------------------------------------------------------
    */

    public function approve_review($reviewId = NULL)
    {
        $admin = $this->authorizeAdmin();

        if (!$admin) {
            return;
        }

        $reviewId = (int) $reviewId;

        if ($reviewId <= 0) {
            return $this->jsonResponse(
                false,
                'Valid review ID is required.',
                array(),
                400
            );
        }

        $review = $this->Admin_model->get_review_by_id($reviewId);

        if (!$review) {
            return $this->jsonResponse(
                false,
                'Review not found.',
                array(),
                404
            );
        }

        if ($review['status'] === 'approved') {
            return $this->jsonResponse(
                true,
                'Review is already approved.',
                array('review_id' => $reviewId)
            );
        }

        $updated = $this->Admin_model->approve_review($reviewId);

        if (!$updated) {
            return $this->jsonResponse(
                false,
                'Unable to approve review.',
                array(),
                500
            );
        }

        return $this->jsonResponse(
            true,
            'Review approved successfully.',
            array(
                'review_id' => $reviewId,
                'status' => 'approved'
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | REJECT REVIEW
    |--------------------------------------------------------------------------
    */

    public function reject_review($reviewId = NULL)
    {
        $admin = $this->authorizeAdmin();

        if (!$admin) {
            return;
        }

        $reviewId = (int) $reviewId;

        if ($reviewId <= 0) {
            return $this->jsonResponse(
                false,
                'Valid review ID is required.',
                array(),
                400
            );
        }

        $review = $this->Admin_model->get_review_by_id($reviewId);

        if (!$review) {
            return $this->jsonResponse(
                false,
                'Review not found.',
                array(),
                404
            );
        }

        if ($review['status'] === 'rejected') {
            return $this->jsonResponse(
                true,
                'Review is already rejected.',
                array('review_id' => $reviewId)
            );
        }

        $updated = $this->Admin_model->reject_review($reviewId);

        if (!$updated) {
            return $this->jsonResponse(
                false,
                'Unable to reject review.',
                array(),
                500
            );
        }

        return $this->jsonResponse(
            true,
            'Review rejected successfully.',
            array(
                'review_id' => $reviewId,
                'status' => 'rejected'
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | DELETE REVIEW
    |--------------------------------------------------------------------------
    */

    public function delete_review($reviewId = NULL)
    {
        $admin = $this->authorizeAdmin();

        if (!$admin) {
            return;
        }

        $reviewId = (int) $reviewId;

        if ($reviewId <= 0) {
            return $this->jsonResponse(
                false,
                'Valid review ID is required.',
                array(),
                400
            );
        }

        $review = $this->Admin_model->get_review_by_id($reviewId);

        if (!$review) {
            return $this->jsonResponse(
                false,
                'Review not found.',
                array(),
                404
            );
        }

        $deleted = $this->Admin_model->delete_review($reviewId);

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
