
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Tmdb
{
    private $base_url;
    private $api_token;

    public function __construct()
    {
        $CI =& get_instance();

        // Load TMDB configuration
        $CI->config->load('tmdb', TRUE);

        $config = $CI->config->item('tmdb');

        $this->base_url = rtrim($config['base_url'], '/');
        $this->api_token = $config['api_token'];
    }

    /*
    |--------------------------------------------------------------------------
    | Send GET Request to TMDB
    |--------------------------------------------------------------------------
    */

    public function get($endpoint, $params = [])
    {
        if (empty($this->api_token) ||
            $this->api_token === 'YOUR_TMDB_API_READ_ACCESS_TOKEN') {
            throw new Exception('TMDB API token is not configured.');
        }

        $url = $this->base_url . '/' . ltrim($endpoint, '/');

        if (!empty($params)) {
            $url .= '?' . http_build_query($params);
        }

        $curl = curl_init();

        curl_setopt_array($curl, [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => TRUE,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $this->api_token,
                'Accept: application/json'
            ],
            CURLOPT_TIMEOUT => 20,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_SSL_VERIFYPEER => TRUE,
            CURLOPT_SSL_VERIFYHOST => 2
        ]);

        $response = curl_exec($curl);

        $curl_error = curl_error($curl);
        $http_code = curl_getinfo($curl, CURLINFO_HTTP_CODE);

        curl_close($curl);

        // Check cURL errors
        if ($response === FALSE) {
            throw new Exception('TMDB connection failed: ' . $curl_error);
        }

        // Decode JSON response
        $data = json_decode($response, TRUE);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception('Invalid JSON response received from TMDB.');
        }

        // Check TMDB HTTP status
        if ($http_code < 200 || $http_code >= 300) {
            $message = isset($data['status_message'])
                ? $data['status_message']
                : 'TMDB API request failed.';

            throw new Exception($message, $http_code);
        }

        return $data;
    }
}
