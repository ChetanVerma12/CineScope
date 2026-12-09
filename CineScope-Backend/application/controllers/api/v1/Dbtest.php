
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Dbtest extends CI_Controller
{
    public function index()
    {
        // Temporary diagnostic endpoint protection
        $secret = getenv('DB_DIAGNOSTIC_SECRET');
        $provided = $this->input->get_request_header('X-Diagnostic-Key');

        if (!$secret || !$provided || !hash_equals($secret, $provided)) {
            return $this->output
                ->set_status_header(403)
                ->set_content_type('application/json')
                ->set_output(json_encode([
                    'success' => false,
                    'message' => 'Forbidden'
                ]));
        }

        $checks = [];

        // Check database environment variables
        foreach (['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASS', 'DB_NAME'] as $key) {
            $checks[$key] = getenv($key) !== false && getenv($key) !== '';
        }

        // Check local CA certificate
        $ca = APPPATH . 'config/certs/isrgrootx1.pem';
        $checks['SSL_CA_EXISTS'] = file_exists($ca);
        $checks['SSL_CA_READABLE'] = is_readable($ca);

        // Check database connection
        $db = $this->load->database('default', TRUE);

        $checks['DB_CONNECTED'] = ($db->conn_id !== FALSE);

        if (!$checks['DB_CONNECTED']) {
            // Capture actual database connection error
            $checks['DB_ERROR'] = $db->error();
        }

        if ($checks['DB_CONNECTED']) {
            $checks['DATABASE_NAME'] = $db->database;
            $checks['USERS_TABLE_EXISTS'] = $db->table_exists('users');
        }

        return $this->output
            ->set_content_type('application/json')
            ->set_output(json_encode($checks));
    }
}
