
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

/*
|--------------------------------------------------------------------------
| JWT Configuration
|--------------------------------------------------------------------------
*/

// Secret key generated from PHP random_bytes()
$config['jwt_secret'] = 'eadb5aee59c62daba03d3e779e6a4e01d978250a058d0bcb09df2a8efb991298';

// JWT Algorithm
$config['jwt_algorithm'] = 'HS256';

// Token issuer
$config['jwt_issuer'] = 'CineScope';

// Token audience
$config['jwt_audience'] = 'CineScope-Users';

// Access Token Expiry: 1 Hour
$config['jwt_access_token_expiry'] = 3600;

// Refresh Token Expiry: 7 Days
$config['jwt_refresh_token_expiry'] = 604800;

// Allowed clock difference: 60 Seconds
$config['jwt_leeway'] = 60;
