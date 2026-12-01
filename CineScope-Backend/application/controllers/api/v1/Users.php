
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Users extends CI_Controller
{
    public function __construct()
    {
        parent::__construct();

        $this->load->database();
        $this->load->model('User_model');
        $this->load->library('jwt');
        $this->load->library('upload');
    }

    // Common JSON response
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
        $header = $this->input->get_request_header('Authorization');

        if (!$header && function_exists('getallheaders')) {
            $headers = getallheaders();

            $header = isset($headers['Authorization'])
                ? $headers['Authorization']
                : (isset($headers['authorization'])
                    ? $headers['authorization']
                    : '');
        }

        if (!preg_match('/Bearer\s+(\S+)/i', $header, $matches)) {
            return FALSE;
        }

        $decoded = $this->jwt->validateToken($matches[1]);

        if (!$decoded || !isset($decoded->sub)) {
            return FALSE;
        }

        return (int) $decoded->sub;
    }

    // Read JSON request body
    private function getRequestData()
    {
        $json = json_decode($this->input->raw_input_stream, true);

        if (is_array($json)) {
            return $json;
        }

        return $this->input->post(NULL, TRUE) ?: array();
    }

    // Check authenticated active user
    private function getActiveUser($userId)
    {
        $user = $this->User_model->getUserProfile($userId);

        if (!$user || $user->status !== 'active') {
            return FALSE;
        }

        return $user;
    }

    /*
    |--------------------------------------------------------------------------
    | GET USER ACTIVITY COUNTS
    |--------------------------------------------------------------------------
    | Counts Watchlist, Favourites, Ratings and Reviews
    */
    private function getUserActivityCounts($userId)
    {
        $watchlistCount = $this->db
            ->where('user_id', $userId)
            ->count_all_results('watchlists');

        $favouritesCount = $this->db
            ->where('user_id', $userId)
            ->count_all_results('favourites');

        $ratingsCount = $this->db
            ->where('user_id', $userId)
            ->count_all_results('ratings');

        $reviewsCount = $this->db
            ->where('user_id', $userId)
            ->count_all_results('reviews');

        return array(
            'watchlist'  => (int) $watchlistCount,
            'favourites' => (int) $favouritesCount,
            'ratings'    => (int) $ratingsCount,
            'reviews'    => (int) $reviewsCount
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET / PUT USER PROFILE
    |--------------------------------------------------------------------------
    */
    public function profile()
    {
        $method = $this->input->method(TRUE);

        if (!in_array($method, array('GET', 'PUT'))) {
            return $this->jsonResponse(
                false,
                'Method not allowed.',
                array(),
                405
            );
        }

        // JWT authentication
        $userId = $this->getAuthenticatedUserId();

        if (!$userId) {
            return $this->jsonResponse(
                false,
                'Unauthenticated. Please login again.',
                array(),
                401
            );
        }

        // Check user account
        $currentUser = $this->getActiveUser($userId);

        if (!$currentUser) {
            return $this->jsonResponse(
                false,
                'User not found or account blocked.',
                array(),
                403
            );
        }

        // GET: Fetch profile with activity counts
        if ($method === 'GET') {

            $activity = $this->getUserActivityCounts($userId);

            return $this->jsonResponse(
                true,
                'User profile fetched successfully.',
                array(
                    'user' => $currentUser,
                    'activity' => $activity
                )
            );
        }

        // PUT: Update profile
        $input = $this->getRequestData();

        $userData = array();
        $profileData = array();

        // Update name
        if (array_key_exists('name', $input)) {
            $name = trim((string) $input['name']);

            if ($name === '' || strlen($name) > 100) {
                return $this->jsonResponse(
                    false,
                    'Name is required and cannot exceed 100 characters.',
                    array(),
                    400
                );
            }

            $userData['name'] = $name;
        }

        // Update bio
        if (array_key_exists('bio', $input)) {
            $bio = trim((string) $input['bio']);

            if (strlen($bio) > 5000) {
                return $this->jsonResponse(
                    false,
                    'Bio cannot exceed 5000 characters.',
                    array(),
                    400
                );
            }

            $profileData['bio'] = $bio !== '' ? $bio : NULL;
        }

        // Update date of birth
        if (array_key_exists('date_of_birth', $input)) {
            $dob = trim((string) $input['date_of_birth']);

            if ($dob === '') {
                $profileData['date_of_birth'] = NULL;
            } else {
                $date = DateTime::createFromFormat('!Y-m-d', $dob);

                if (!$date || $date->format('Y-m-d') !== $dob) {
                    return $this->jsonResponse(
                        false,
                        'Date of birth must be in YYYY-MM-DD format.',
                        array(),
                        400
                    );
                }

                if ($dob > date('Y-m-d')) {
                    return $this->jsonResponse(
                        false,
                        'Date of birth cannot be in the future.',
                        array(),
                        400
                    );
                }

                $profileData['date_of_birth'] = $dob;
            }
        }

        // Update gender
        if (array_key_exists('gender', $input)) {
            $gender = trim((string) $input['gender']);

            if (strlen($gender) > 20) {
                return $this->jsonResponse(
                    false,
                    'Gender cannot exceed 20 characters.',
                    array(),
                    400
                );
            }

            $profileData['gender'] = $gender !== '' ? $gender : NULL;
        }

        if (empty($userData) && empty($profileData)) {
            return $this->jsonResponse(
                false,
                'No valid profile fields were provided.',
                array(),
                400
            );
        }

        // Update database transactionally
        $this->db->trans_begin();

        $success = TRUE;

        if (!empty($userData)) {
            $success = $this->User_model->updateUserName(
                $userId,
                $userData['name']
            );
        }

        if ($success && !empty($profileData)) {
            $success = $this->User_model->updateProfileDetails(
                $userId,
                $profileData
            );
        }

        if (!$success || $this->db->trans_status() === FALSE) {
            $this->db->trans_rollback();

            return $this->jsonResponse(
                false,
                'Profile update failed. Please try again.',
                array(),
                500
            );
        }

        $this->db->trans_commit();

        // Fetch updated profile
        $updatedUser = $this->User_model->getUserProfile($userId);

        return $this->jsonResponse(
            true,
            'Profile updated successfully.',
            array('user' => $updatedUser)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | POST /api/v1/user/profile/image
    |--------------------------------------------------------------------------
    | Upload profile picture
    */
    public function upload_profile_image()
    {
        // Check request method
        if ($this->input->method(TRUE) !== 'POST') {
            return $this->jsonResponse(
                false,
                'Method not allowed.',
                array(),
                405
            );
        }

        // JWT authentication
        $userId = $this->getAuthenticatedUserId();

        if (!$userId) {
            return $this->jsonResponse(
                false,
                'Unauthenticated. Please login again.',
                array(),
                401
            );
        }

        // Check active user
        $currentUser = $this->getActiveUser($userId);

        if (!$currentUser) {
            return $this->jsonResponse(
                false,
                'User not found or account blocked.',
                array(),
                403
            );
        }

        // Check uploaded file
        if (
            !isset($_FILES['profile_image']) ||
            empty($_FILES['profile_image']['name'])
        ) {
            return $this->jsonResponse(
                false,
                'Please select a profile image.',
                array(),
                400
            );
        }

        // Check PHP upload errors
        if ($_FILES['profile_image']['error'] !== UPLOAD_ERR_OK) {
            return $this->jsonResponse(
                false,
                'Image upload failed. Please try again.',
                array(),
                400
            );
        }

        // Create upload directory
        $uploadPath = FCPATH . 'uploads/profiles/';

        if (
            !is_dir($uploadPath) &&
            !mkdir($uploadPath, 0755, TRUE)
        ) {
            return $this->jsonResponse(
                false,
                'Unable to create upload directory.',
                array(),
                500
            );
        }

        // Upload configuration
        $config = array(
            'upload_path'   => $uploadPath,
            'allowed_types' => 'jpg|jpeg|png|webp',
            'max_size'      => 2048,
            'max_width'     => 5000,
            'max_height'    => 5000,
            'encrypt_name'  => TRUE,
            'remove_spaces' => TRUE,
            'detect_mime'   => TRUE,
            'mod_mime_fix'  => TRUE
        );

        $this->upload->initialize($config);

        // Upload image
        if (!$this->upload->do_upload('profile_image')) {
            $uploadError = strip_tags(
                $this->upload->display_errors('', '')
            );

            return $this->jsonResponse(
                false,
                $uploadError,
                array(),
                400
            );
        }

        $uploadData = $this->upload->data();

        // Store relative image path
        $imagePath = 'uploads/profiles/' . $uploadData['file_name'];

        // Update database
        $updated = $this->User_model->updateProfileDetails(
            $userId,
            array('profile_image' => $imagePath)
        );

        if (!$updated) {
            // Delete newly uploaded file if database update fails
            if (is_file($uploadData['full_path'])) {
                unlink($uploadData['full_path']);
            }

            return $this->jsonResponse(
                false,
                'Unable to save profile image. Please try again.',
                array(),
                500
            );
        }

        // Delete previous image if it belongs to our profile upload folder
        if (!empty($currentUser->profile_image)) {
            $oldFileName = basename($currentUser->profile_image);

            if (
                $oldFileName !== '' &&
                $currentUser->profile_image === 'uploads/profiles/' . $oldFileName
            ) {
                $oldImagePath = $uploadPath . $oldFileName;

                if (
                    is_file($oldImagePath) &&
                    $oldImagePath !== $uploadData['full_path']
                ) {
                    unlink($oldImagePath);
                }
            }
        }

        // Fetch updated profile
        $updatedUser = $this->User_model->getUserProfile($userId);

        return $this->jsonResponse(
            true,
            'Profile image uploaded successfully.',
            array(
                'user' => $updatedUser,
                'image_path' => $imagePath
            )
        );
    }
}
