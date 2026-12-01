
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Auth extends CI_Controller
{
    public function __construct()
    {
        parent::__construct();

        $this->load->database();
        $this->load->library('jwt');
        $this->load->library('form_validation');
        $this->load->model('User_model');
    }

    // Read JSON or form-data request
    private function getRequestData()
    {
        $json = json_decode($this->input->raw_input_stream, true);

        if (is_array($json)) {
            return $json;
        }

        return $this->input->post(NULL, TRUE) ?: array();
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

    // Extract Bearer token
    private function getBearerToken()
    {
        $header = $this->input->get_request_header('Authorization');

        if (!$header && function_exists('getallheaders')) {
            $headers = getallheaders();

            $header = isset($headers['Authorization'])
                ? $headers['Authorization']
                : (isset($headers['authorization']) ? $headers['authorization'] : '');
        }

        if (preg_match('/Bearer\s+(\S+)/i', $header, $matches)) {
            return $matches[1];
        }

        return NULL;
    }

    // Validate JWT and return user ID
    private function getAuthenticatedUserId()
    {
        $token = $this->getBearerToken();

        if (!$token) {
            return FALSE;
        }

        $decoded = $this->jwt->validateToken($token);

        if (!$decoded || !isset($decoded->sub)) {
            return FALSE;
        }

        return (int) $decoded->sub;
    }

    // POST: Register
    public function register()
    {
        if ($this->input->method(TRUE) !== 'POST') {
            return $this->jsonResponse(
                false,
                'Method not allowed.',
                array(),
                405
            );
        }

        $input = $this->getRequestData();

        $name = isset($input['name'])
            ? trim($input['name'])
            : '';

        $email = isset($input['email'])
            ? strtolower(trim($input['email']))
            : '';

        $password = isset($input['password'])
            ? $input['password']
            : '';

        if ($name === '' || $email === '' || $password === '') {
            return $this->jsonResponse(
                false,
                'Name, email and password are required.',
                array(),
                400
            );
        }

        if (strlen($name) > 100) {
            return $this->jsonResponse(
                false,
                'Name cannot exceed 100 characters.',
                array(),
                400
            );
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) {
            return $this->jsonResponse(
                false,
                'Please enter a valid email address.',
                array(),
                400
            );
        }

        if (strlen($password) < 8) {
            return $this->jsonResponse(
                false,
                'Password must contain at least 8 characters.',
                array(),
                400
            );
        }

        // Check whether email already exists
        $existingUser = $this->db
            ->get_where('users', array('email' => $email))
            ->row();

        if ($existingUser) {
            return $this->jsonResponse(
                false,
                'Email address is already registered.',
                array(),
                409
            );
        }

        // Hash password
        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

        $userData = array(
            'name'     => $name,
            'email'    => $email,
            'password' => $hashedPassword,
            'status'   => 'active'
        );

        $inserted = $this->db->insert('users', $userData);

        if (!$inserted) {
            return $this->jsonResponse(
                false,
                'Registration failed. Please try again.',
                array(),
                500
            );
        }

        $userId = $this->db->insert_id();

        $user = array(
            'id'    => $userId,
            'name'  => $name,
            'email' => $email,
            'role'  => 'user'
        );

        $token = $this->jwt->generateToken($userId, 'user');

        return $this->jsonResponse(
            true,
            'Registration successful.',
            array(
                'user'         => $user,
                'access_token' => $token,
                'token_type'   => 'Bearer'
            ),
            201
        );
    }

    // POST: Login
    public function login()
    {
        if ($this->input->method(TRUE) !== 'POST') {
            return $this->jsonResponse(
                false,
                'Method not allowed.',
                array(),
                405
            );
        }

        $input = $this->getRequestData();

        $email = isset($input['email'])
            ? strtolower(trim($input['email']))
            : '';

        $password = isset($input['password'])
            ? $input['password']
            : '';

        if ($email === '' || $password === '') {
            return $this->jsonResponse(
                false,
                'Email and password are required.',
                array(),
                400
            );
        }

        $user = $this->db
            ->get_where('users', array('email' => $email))
            ->row();

        if (!$user || !password_verify($password, $user->password)) {
            return $this->jsonResponse(
                false,
                'Invalid email or password.',
                array(),
                401
            );
        }

        if ($user->status !== 'active') {
            return $this->jsonResponse(
                false,
                'Your account is blocked.',
                array(),
                403
            );
        }

        $token = $this->jwt->generateToken($user->id, 'user');

        $userData = array(
            'id'    => (int) $user->id,
            'name'  => $user->name,
            'email' => $user->email,
            'role'  => 'user'
        );

        return $this->jsonResponse(
            true,
            'Login successful.',
            array(
                'user'         => $userData,
                'access_token' => $token,
                'token_type'   => 'Bearer'
            )
        );
    }

    // GET: Logged-in user profile
    public function me()
    {
        if ($this->input->method(TRUE) !== 'GET') {
            return $this->jsonResponse(
                false,
                'Method not allowed.',
                array(),
                405
            );
        }

        // Authenticate user through JWT
        $userId = $this->getAuthenticatedUserId();

        if (!$userId) {
            return $this->jsonResponse(
                false,
                'Unauthenticated. Please login again.',
                array(),
                401
            );
        }

        // Fetch complete profile from users and user_profiles tables
        $user = $this->User_model->getUserProfile($userId);

        if (!$user || $user->status !== 'active') {
            return $this->jsonResponse(
                false,
                'User not found or account blocked.',
                array(),
                401
            );
        }

        return $this->jsonResponse(
            true,
            'User profile fetched successfully.',
            array('user' => $user)
        );
    }

    // POST: Logout
    public function logout()
    {
        if ($this->input->method(TRUE) !== 'POST') {
            return $this->jsonResponse(
                false,
                'Method not allowed.',
                array(),
                405
            );
        }

        $userId = $this->getAuthenticatedUserId();

        if (!$userId) {
            return $this->jsonResponse(
                false,
                'Unauthenticated.',
                array(),
                401
            );
        }

        // JWT access token is stateless.
        // Frontend must discard its local access token.

        return $this->jsonResponse(
            true,
            'Logout successful. Please discard your access token.',
            array()
        );
    }

    // POST: Check registered email for password reset
    public function forgot_password()
    {
        if ($this->input->method(TRUE) !== 'POST') {
            return $this->jsonResponse(
                false,
                'Method not allowed.',
                array(),
                405
            );
        }

        $input = $this->getRequestData();

        $email = isset($input['email'])
            ? strtolower(trim($input['email']))
            : '';

        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return $this->jsonResponse(
                false,
                'Please enter a valid email address.',
                array(),
                400
            );
        }

        // Check only users table (Admin cannot reset password here)
        $user = $this->db
            ->get_where('users', array('email' => $email))
            ->row();

        if (!$user) {
            return $this->jsonResponse(
                false,
                'No account found with this email address.',
                array(),
                404
            );
        }

        if ($user->status !== 'active') {
            return $this->jsonResponse(
                false,
                'This account is not active.',
                array(),
                403
            );
        }

        return $this->jsonResponse(
            true,
            'Email verified. Please enter the verification code.',
            array(
                'email' => $email
            )
        );
    }


    // POST: Verify static password reset code
    public function verify_reset_code()
    {
        if ($this->input->method(TRUE) !== 'POST') {
            return $this->jsonResponse(
                false,
                'Method not allowed.',
                array(),
                405
            );
        }

        $input = $this->getRequestData();

        $email = isset($input['email'])
            ? strtolower(trim($input['email']))
            : '';

        $code = isset($input['code'])
            ? trim((string) $input['code'])
            : '';

        if ($email === '' || $code === '') {
            return $this->jsonResponse(
                false,
                'Email and verification code are required.',
                array(),
                400
            );
        }

        // Verify registered user
        $user = $this->db
            ->get_where('users', array('email' => $email))
            ->row();

        if (!$user || $user->status !== 'active') {
            return $this->jsonResponse(
                false,
                'Invalid email or verification code.',
                array(),
                400
            );
        }

        // Static verification code (Demo project only)
        if (!hash_equals('user@123', $code)) {
            return $this->jsonResponse(
                false,
                'Incorrect verification code.',
                array(),
                400
            );
        }

        return $this->jsonResponse(
            true,
            'Verification successful. You can reset your password now.',
            array(
                'email' => $email,
                'verified' => true
            )
        );
    }


    // POST: Reset user password
    public function reset_password()
    {
        if ($this->input->method(TRUE) !== 'POST') {
            return $this->jsonResponse(
                false,
                'Method not allowed.',
                array(),
                405
            );
        }

        $input = $this->getRequestData();

        $email = isset($input['email'])
            ? strtolower(trim($input['email']))
            : '';

        $code = isset($input['code'])
            ? trim((string) $input['code'])
            : '';

        $password = isset($input['password'])
            ? $input['password']
            : '';

        $confirmPassword = isset($input['confirm_password'])
            ? $input['confirm_password']
            : '';

        if (
            $email === '' ||
            $code === '' ||
            $password === '' ||
            $confirmPassword === ''
        ) {
            return $this->jsonResponse(
                false,
                'All fields are required.',
                array(),
                400
            );
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return $this->jsonResponse(
                false,
                'Invalid email address.',
                array(),
                400
            );
        }

        if (!hash_equals('user@123', $code)) {
            return $this->jsonResponse(
                false,
                'Invalid verification code.',
                array(),
                400
            );
        }

        if (strlen($password) < 8) {
            return $this->jsonResponse(
                false,
                'Password must contain at least 8 characters.',
                array(),
                400
            );
        }

        if ($password !== $confirmPassword) {
            return $this->jsonResponse(
                false,
                'Passwords do not match.',
                array(),
                400
            );
        }

        // Find user only in users table
        $user = $this->db
            ->get_where('users', array('email' => $email))
            ->row();

        if (!$user || $user->status !== 'active') {
            return $this->jsonResponse(
                false,
                'User account not found or inactive.',
                array(),
                404
            );
        }

        // Securely hash new password
        $hashedPassword = password_hash(
            $password,
            PASSWORD_DEFAULT
        );

        $updated = $this->db
            ->where('id', $user->id)
            ->update('users', array(
                'password' => $hashedPassword
            ));

        if (!$updated) {
            return $this->jsonResponse(
                false,
                'Password reset failed. Please try again.',
                array(),
                500
            );
        }

        return $this->jsonResponse(
            true,
            'Password reset successfully. Please login with your new password.',
            array()
        );
    }

}
