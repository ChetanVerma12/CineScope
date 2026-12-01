
<?php

/*
|--------------------------------------------------------------------------
| CORS CONFIGURATION
|--------------------------------------------------------------------------
*/

$allowed_origins = [
    'http://localhost:5173',
    'https://cinescope-frontend-19dj.onrender.com'
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($origin !== '' && in_array($origin, $allowed_origins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
}

header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept');
header('Access-Control-Max-Age: 86400');

// Handle browser preflight requests
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/*
|--------------------------------------------------------------------------
| APPLICATION ENVIRONMENT
|--------------------------------------------------------------------------
*/

define(
    'ENVIRONMENT',
    isset($_SERVER['CI_ENV'])
        ? $_SERVER['CI_ENV']
        : 'production'
);

/*
|--------------------------------------------------------------------------
| ERROR REPORTING
|--------------------------------------------------------------------------
*/

switch (ENVIRONMENT) {
    case 'development':
        error_reporting(E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED);
        ini_set('display_errors', '1');
        ini_set('log_errors', '1');
        break;

    case 'testing':
    case 'production':
        error_reporting(E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED);
        ini_set('display_errors', '0');
        ini_set('log_errors', '1');
        break;

    default:
        header('HTTP/1.1 503 Service Unavailable', true, 503);
        echo 'The application environment is not set correctly.';
        exit(1);
}

/*
|--------------------------------------------------------------------------
| SYSTEM DIRECTORY NAME
|--------------------------------------------------------------------------
*/

$system_path = 'system';

/*
|--------------------------------------------------------------------------
| APPLICATION DIRECTORY NAME
|--------------------------------------------------------------------------
*/

$application_folder = 'application';

/*
|--------------------------------------------------------------------------
| VIEW DIRECTORY NAME
|--------------------------------------------------------------------------
*/

$view_folder = '';

/*
|--------------------------------------------------------------------------
| CUSTOM ROUTING
|--------------------------------------------------------------------------
*/

// $routing['directory'] = '';
// $routing['controller'] = '';
// $routing['function'] = '';

// $assign_to_config['name_of_config_item'] = 'value';

/*
|--------------------------------------------------------------------------
| END OF USER CONFIGURABLE SETTINGS
|--------------------------------------------------------------------------
*/

if (defined('STDIN')) {
    chdir(dirname(__FILE__));
}

/*
|--------------------------------------------------------------------------
| RESOLVE SYSTEM PATH
|--------------------------------------------------------------------------
*/

if (($_temp = realpath($system_path)) !== false) {
    $system_path = $_temp . DIRECTORY_SEPARATOR;
} else {
    $system_path = strtr(
        rtrim($system_path, '/\\'),
        '/\\',
        DIRECTORY_SEPARATOR . DIRECTORY_SEPARATOR
    ) . DIRECTORY_SEPARATOR;
}

// Validate system directory
if (!is_dir($system_path)) {
    header('HTTP/1.1 503 Service Unavailable', true, 503);
    echo 'Your system folder path does not appear to be set correctly.';
    exit(3);
}

/*
|--------------------------------------------------------------------------
| DEFINE MAIN PATH CONSTANTS
|--------------------------------------------------------------------------
*/

define('SELF', pathinfo(__FILE__, PATHINFO_BASENAME));
define('BASEPATH', $system_path);
define('FCPATH', dirname(__FILE__) . DIRECTORY_SEPARATOR);
define('SYSDIR', basename(BASEPATH));

/*
|--------------------------------------------------------------------------
| APPLICATION DIRECTORY
|--------------------------------------------------------------------------
*/

if (is_dir($application_folder)) {
    if (($_temp = realpath($application_folder)) !== false) {
        $application_folder = $_temp;
    } else {
        $application_folder = strtr(
            rtrim($application_folder, '/\\'),
            '/\\',
            DIRECTORY_SEPARATOR . DIRECTORY_SEPARATOR
        );
    }
} elseif (is_dir(BASEPATH . $application_folder . DIRECTORY_SEPARATOR)) {
    $application_folder = BASEPATH . strtr(
        trim($application_folder, '/\\'),
        '/\\',
        DIRECTORY_SEPARATOR . DIRECTORY_SEPARATOR
    );
} else {
    header('HTTP/1.1 503 Service Unavailable', true, 503);
    echo 'Your application folder path does not appear to be set correctly.';
    exit(3);
}

define('APPPATH', $application_folder . DIRECTORY_SEPARATOR);

/*
|--------------------------------------------------------------------------
| VIEWS DIRECTORY
|--------------------------------------------------------------------------
*/

if (!isset($view_folder[0]) && is_dir(APPPATH . 'views' . DIRECTORY_SEPARATOR)) {
    $view_folder = APPPATH . 'views';
} elseif (is_dir($view_folder)) {
    if (($_temp = realpath($view_folder)) !== false) {
        $view_folder = $_temp;
    } else {
        $view_folder = strtr(
            rtrim($view_folder, '/\\'),
            '/\\',
            DIRECTORY_SEPARATOR . DIRECTORY_SEPARATOR
        );
    }
} elseif (is_dir(APPPATH . $view_folder . DIRECTORY_SEPARATOR)) {
    $view_folder = APPPATH . strtr(
        trim($view_folder, '/\\'),
        '/\\',
        DIRECTORY_SEPARATOR . DIRECTORY_SEPARATOR
    );
} else {
    header('HTTP/1.1 503 Service Unavailable', true, 503);
    echo 'Your views folder path does not appear to be set correctly.';
    exit(3);
}

define('VIEWPATH', $view_folder . DIRECTORY_SEPARATOR);

/*
|--------------------------------------------------------------------------
| LOAD CODEIGNITER
|--------------------------------------------------------------------------
*/

require_once BASEPATH . 'core/CodeIgniter.php';
