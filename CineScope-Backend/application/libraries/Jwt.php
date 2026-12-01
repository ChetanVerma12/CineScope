
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

use Firebase\JWT\JWT as FirebaseJWT;
use Firebase\JWT\Key;

class Jwt
{
    private $CI;
    private $secret;
    private $algorithm;
    private $issuer;
    private $audience;
    private $accessExpiry;
    private $leeway;

    public function __construct()
    {
        $this->CI =& get_instance();

        // Load JWT configuration
        $this->CI->config->load('jwt', TRUE);

        $this->secret = $this->CI->config->item('jwt_secret', 'jwt');
        $this->algorithm = $this->CI->config->item('jwt_algorithm', 'jwt');
        $this->issuer = $this->CI->config->item('jwt_issuer', 'jwt');
        $this->audience = $this->CI->config->item('jwt_audience', 'jwt');
        $this->accessExpiry = $this->CI->config->item('jwt_access_token_expiry', 'jwt');
        $this->leeway = $this->CI->config->item('jwt_leeway', 'jwt');

        if (empty($this->secret) ||
            $this->secret === 'PASTE_YOUR_GENERATED_SECRET_KEY_HERE') {
            show_error('JWT secret key is missing in application/config/jwt.php');
        }

        // Load Composer autoloader
        require_once FCPATH . 'vendor/autoload.php';
    }

    // Generate JWT access token
    public function generateToken($userId, $role = 'user')
    {
        $issuedAt = time();

        $payload = array(
            'iss'  => $this->issuer,
            'aud'  => $this->audience,
            'iat'  => $issuedAt,
            'nbf'  => $issuedAt,
            'exp'  => $issuedAt + (int) $this->accessExpiry,
            'sub'  => (string) $userId,
            'role' => $role,
            'type' => 'access'
        );

        return FirebaseJWT::encode(
            $payload,
            $this->secret,
            $this->algorithm
        );
    }

    // Validate JWT access token
    public function validateToken($token)
    {
        try {
            FirebaseJWT::$leeway = (int) $this->leeway;

            $decoded = FirebaseJWT::decode(
                $token,
                new Key($this->secret, $this->algorithm)
            );

            if (
                !isset($decoded->iss) ||
                $decoded->iss !== $this->issuer ||
                !isset($decoded->aud) ||
                $decoded->aud !== $this->audience ||
                !isset($decoded->type) ||
                $decoded->type !== 'access' ||
                !isset($decoded->sub)
            ) {
                return FALSE;
            }

            return $decoded;

        } catch (Throwable $e) {
            log_message('error', 'JWT validation failed: ' . $e->getMessage());
            return FALSE;
        }
    }
}
