
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

/*
|--------------------------------------------------------------------------
| DEFAULT ROUTES
|--------------------------------------------------------------------------
*/

$route['default_controller'] = 'welcome';
$route['404_override'] = '';
$route['translate_uri_dashes'] = FALSE;


/*
|--------------------------------------------------------------------------
| API V1 - MOVIE ROUTES
|--------------------------------------------------------------------------
*/

// Movie listing
$route['api/v1/movies/trending']['GET'] = 'api/v1/movies/trending';
$route['api/v1/movies/popular']['GET'] = 'api/v1/movies/popular';
$route['api/v1/movies/top-rated']['GET'] = 'api/v1/movies/top_rated';
$route['api/v1/movies/upcoming']['GET'] = 'api/v1/movies/upcoming';

// Movie videos and similar movies
$route['api/v1/movies/(:num)/videos']['GET'] = 'api/v1/movies/videos/$1';
$route['api/v1/movies/(:num)/similar']['GET'] = 'api/v1/movies/similar/$1';

// Movie reviews
$route['api/v1/movies/(:num)/reviews']['GET'] = 'api/v1/reviews/movie_reviews/$1';

// Movie search
$route['api/v1/movies/search']['GET'] = 'api/v1/movies/search';

// Movie details
$route['api/v1/movies/(:num)']['GET'] = 'api/v1/movies/details/$1';


/*
|--------------------------------------------------------------------------
| API V1 - AUTH ROUTES
|--------------------------------------------------------------------------
*/

$route['api/v1/auth/register']['POST'] = 'api/v1/auth/register';
$route['api/v1/auth/login']['POST'] = 'api/v1/auth/login';
$route['api/v1/auth/me']['GET'] = 'api/v1/auth/me';
$route['api/v1/auth/logout']['POST'] = 'api/v1/auth/logout';

// Forgot Password - Verify Registered Email
$route['api/v1/auth/forgot-password']['POST'] =
    'api/v1/auth/forgot_password';

// Verify Static Reset Code
$route['api/v1/auth/verify-reset-code']['POST'] =
    'api/v1/auth/verify_reset_code';

// Reset Password
$route['api/v1/auth/reset-password']['POST'] =
    'api/v1/auth/reset_password';


/*
|--------------------------------------------------------------------------
| API V1 - USER PROFILE ROUTES
|--------------------------------------------------------------------------
*/

$route['api/v1/user/profile']['GET'] = 'api/v1/users/profile';
$route['api/v1/user/profile']['PUT'] = 'api/v1/users/profile';

$route['api/v1/user/profile/image']['POST'] =
    'api/v1/users/upload_profile_image';


/*
|--------------------------------------------------------------------------
| API V1 - WATCHLIST ROUTES
|--------------------------------------------------------------------------
*/

// Get logged-in user's watchlist
$route['api/v1/user/watchlist']['GET'] = 'api/v1/watchlist/index';

// Add movie to watchlist
$route['api/v1/user/watchlist']['POST'] = 'api/v1/watchlist/add';

// Remove movie from watchlist
$route['api/v1/user/watchlist/(:num)']['DELETE'] = 'api/v1/watchlist/remove/$1';


/*
|--------------------------------------------------------------------------
| API V1 - FAVOURITES ROUTES
|--------------------------------------------------------------------------
*/

// Get logged-in user's favourites
$route['api/v1/user/favourites']['GET'] = 'api/v1/favourites/index';

// Add movie to favourites
$route['api/v1/user/favourites']['POST'] = 'api/v1/favourites/add';

// Remove movie from favourites
$route['api/v1/user/favourites/(:num)']['DELETE'] = 'api/v1/favourites/remove/$1';


/*
|--------------------------------------------------------------------------
| API V1 - RATINGS ROUTES
|--------------------------------------------------------------------------
*/

// Get logged-in user's ratings
$route['api/v1/user/ratings']['GET'] = 'api/v1/ratings/index';

// Add or update movie rating
$route['api/v1/user/ratings']['POST'] = 'api/v1/ratings/save';

// Remove movie rating
$route['api/v1/user/ratings/(:num)']['DELETE'] = 'api/v1/ratings/remove/$1';


/*
|--------------------------------------------------------------------------
| API V1 - REVIEW ROUTES
|--------------------------------------------------------------------------
*/

// Get logged-in user's reviews
$route['api/v1/reviews']['GET'] = 'api/v1/reviews/index';

// Create a new review
$route['api/v1/reviews']['POST'] = 'api/v1/reviews/create';

// Get my reviews
$route['api/v1/reviews/my-reviews']['GET'] = 'api/v1/reviews/my_reviews';

// Update review
$route['api/v1/reviews/(:num)']['PUT'] = 'api/v1/reviews/update/$1';

// Delete review
$route['api/v1/reviews/(:num)']['DELETE'] = 'api/v1/reviews/delete/$1';


/*
|--------------------------------------------------------------------------
| API V1 - ADMIN ROUTES
|--------------------------------------------------------------------------
*/

// Admin Login
$route['api/v1/admin/login']['POST'] = 'api/v1/admin/login';

// Admin Profile
$route['api/v1/admin/me']['GET'] = 'api/v1/admin/me';

// Admin Dashboard
$route['api/v1/admin/dashboard']['GET'] = 'api/v1/admin/dashboard';

// Admin Users
$route['api/v1/admin/users']['GET'] = 'api/v1/admin/users';

// Admin User Status Update
$route['api/v1/admin/users/(:num)/status']['PATCH'] =
    'api/v1/admin/update_user_status/$1';

// Admin Movies
$route['api/v1/admin/movies']['GET'] = 'api/v1/admin/movies';

// Admin Ratings
$route['api/v1/admin/ratings']['GET'] = 'api/v1/admin/ratings';

// Admin Reviews Listing
$route['api/v1/admin/reviews']['GET'] = 'api/v1/admin/reviews';

// Approve Review
$route['api/v1/admin/reviews/(:num)/approve']['PUT'] =
    'api/v1/admin/approve_review/$1';

// Reject Review
$route['api/v1/admin/reviews/(:num)/reject']['PUT'] =
    'api/v1/admin/reject_review/$1';

// Delete Review
$route['api/v1/admin/reviews/(:num)']['DELETE'] =
    'api/v1/admin/delete_review/$1';

$route['api/v1/dbtest']['GET'] = 'api/v1/dbtest/index';