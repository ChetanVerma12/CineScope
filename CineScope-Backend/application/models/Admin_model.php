
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Admin_model extends CI_Model
{
    public function __construct()
    {
        parent::__construct();
        $this->load->database();
    }

    /*
    |--------------------------------------------------------------------------
    | GET ADMIN BY EMAIL
    |--------------------------------------------------------------------------
    */

    public function get_admin_by_email($email)
    {
        return $this->db
            ->where('email', $email)
            ->get('admins')
            ->row_array();
    }

    /*
    |--------------------------------------------------------------------------
    | DASHBOARD STATISTICS
    |--------------------------------------------------------------------------
    */

    public function get_dashboard_statistics()
    {
        $totalUsers = $this->db->count_all('users');

        $activeUsers = $this->db
            ->where('status', 'active')
            ->count_all_results('users');

        $blockedUsers = $this->db
            ->where('status', 'blocked')
            ->count_all_results('users');

        $totalRatings = $this->db->count_all('ratings');

        $totalReviews = $this->db->count_all('reviews');

        $pendingReviews = $this->db
            ->where('status', 'pending')
            ->count_all_results('reviews');

        $approvedReviews = $this->db
            ->where('status', 'approved')
            ->count_all_results('reviews');

        $rejectedReviews = $this->db
            ->where('status', 'rejected')
            ->count_all_results('reviews');

        $movieQuery = $this->db->query("
            SELECT tmdb_movie_id FROM ratings
            UNION
            SELECT tmdb_movie_id FROM reviews
        ");

        $moviesInteracted = $movieQuery->num_rows();

        return array(
            'total_movies' => (int) $moviesInteracted,
            'total_users' => (int) $totalUsers,
            'active_users' => (int) $activeUsers,
            'blocked_users' => (int) $blockedUsers,
            'total_ratings' => (int) $totalRatings,
            'total_reviews' => (int) $totalReviews,
            'pending_reviews' => (int) $pendingReviews,
            'approved_reviews' => (int) $approvedReviews,
            'rejected_reviews' => (int) $rejectedReviews
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET RECENT USERS
    |--------------------------------------------------------------------------
    */

    public function get_recent_users($limit = 4)
    {
        return $this->db
            ->select('id, name, email, status, created_at')
            ->from('users')
            ->order_by('created_at', 'DESC')
            ->limit($limit)
            ->get()
            ->result_array();
    }

    /*
    |--------------------------------------------------------------------------
    | GET ALL USERS
    |--------------------------------------------------------------------------
    */

    public function get_all_users($limit = 10, $offset = 0, $search = '')
    {
        $this->db->select('id, name, email, status, created_at');
        $this->db->from('users');

        if ($search !== '') {
            $this->db->group_start();
            $this->db->like('name', $search);
            $this->db->or_like('email', $search);
            $this->db->group_end();
        }

        $this->db->order_by('created_at', 'DESC');
        $this->db->limit($limit, $offset);

        return $this->db->get()->result_array();
    }

    /*
    |--------------------------------------------------------------------------
    | COUNT USERS
    |--------------------------------------------------------------------------
    */

    public function count_users($search = '')
    {
        $this->db->from('users');

        if ($search !== '') {
            $this->db->group_start();
            $this->db->like('name', $search);
            $this->db->or_like('email', $search);
            $this->db->group_end();
        }

        return (int) $this->db->count_all_results();
    }

    /*
    |--------------------------------------------------------------------------
    | GET SINGLE USER
    |--------------------------------------------------------------------------
    */

    public function get_user_by_id($userId)
    {
        return $this->db
            ->select('id, name, email, status, created_at, updated_at')
            ->from('users')
            ->where('id', $userId)
            ->get()
            ->row_array();
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE USER STATUS
    |--------------------------------------------------------------------------
    */

    public function update_user_status($userId, $status)
    {
        if (!in_array($status, array('active', 'blocked'), true)) {
            return FALSE;
        }

        $this->db->where('id', $userId);

        return $this->db->update(
            'users',
            array('status' => $status)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET ALL RATINGS
    |--------------------------------------------------------------------------
    */

    public function get_all_ratings($limit = 10, $offset = 0, $search = '')
    {
        $this->db->select('
            ratings.id,
            ratings.user_id,
            ratings.tmdb_movie_id,
            ratings.rating,
            ratings.created_at,
            ratings.updated_at,
            users.name AS user_name,
            users.email AS user_email
        ');

        $this->db->from('ratings');

        $this->db->join(
            'users',
            'users.id = ratings.user_id',
            'left'
        );

        if ($search !== '') {
            $this->db->group_start();

            $this->db->like('users.name', $search);
            $this->db->or_like('users.email', $search);
            $this->db->or_like('ratings.tmdb_movie_id', $search);

            $this->db->group_end();
        }

        $this->db->order_by('ratings.created_at', 'DESC');
        $this->db->limit($limit, $offset);

        return $this->db->get()->result_array();
    }

    /*
    |--------------------------------------------------------------------------
    | COUNT RATINGS
    |--------------------------------------------------------------------------
    */

    public function count_ratings($search = '')
    {
        $this->db->from('ratings');

        if ($search !== '') {
            $this->db->join(
                'users',
                'users.id = ratings.user_id',
                'left'
            );

            $this->db->group_start();

            $this->db->like('users.name', $search);
            $this->db->or_like('users.email', $search);
            $this->db->or_like('ratings.tmdb_movie_id', $search);

            $this->db->group_end();
        }

        return (int) $this->db->count_all_results();
    }

    /*
    |--------------------------------------------------------------------------
    | GET RATING STATISTICS
    |--------------------------------------------------------------------------
    */

    public function get_rating_statistics()
    {
        $result = $this->db
            ->select('
                COUNT(id) AS total_ratings,
                AVG(rating) AS average_rating,
                MAX(rating) AS highest_rating
            ')
            ->get('ratings')
            ->row_array();

        return array(
            'total_ratings' => (int) ($result['total_ratings'] ?? 0),
            'average_rating' => round(
                (float) ($result['average_rating'] ?? 0),
                1
            ),
            'highest_rating' => (float) ($result['highest_rating'] ?? 0)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET RECENT REVIEWS
    |--------------------------------------------------------------------------
    */

    public function get_recent_reviews($limit = 3)
    {
        $this->db->select('
            reviews.id,
            reviews.user_id,
            reviews.tmdb_movie_id,
            reviews.title,
            reviews.review,
            reviews.rating,
            reviews.status,
            reviews.created_at,
            users.name AS user_name
        ');

        $this->db->from('reviews');

        $this->db->join(
            'users',
            'users.id = reviews.user_id',
            'left'
        );

        $this->db->order_by('reviews.created_at', 'DESC');
        $this->db->limit($limit);

        return $this->db->get()->result_array();
    }

    /*
    |--------------------------------------------------------------------------
    | GET ALL REVIEWS
    |--------------------------------------------------------------------------
    */

   
public function get_all_reviews(
    $limit = 10,
    $offset = 0,
    $status = NULL,
    $search = ''
) {
    $this->db->select('
        reviews.id,
        reviews.user_id,
        reviews.tmdb_movie_id,
        reviews.title,
        reviews.review,
        reviews.rating,
        reviews.contains_spoiler,
        reviews.status,
        reviews.created_at,
        reviews.updated_at,
        users.name AS user_name,
        users.email AS user_email
    ');

    $this->db->from('reviews');

    $this->db->join(
        'users',
        'users.id = reviews.user_id',
        'left'
    );

    // Status filter
    if ($status !== NULL && $status !== '') {
        $this->db->where('reviews.status', $status);
    }

    // Search functionality
    if ($search !== '') {
        $this->db->group_start();

        $this->db->like('users.name', $search);
        $this->db->or_like('users.email', $search);
        $this->db->or_like('reviews.tmdb_movie_id', $search);
        $this->db->or_like('reviews.title', $search);
        $this->db->or_like('reviews.review', $search);

        $this->db->group_end();
    }

    $this->db->order_by('reviews.created_at', 'DESC');
    $this->db->limit($limit, $offset);

    return $this->db->get()->result_array();
}


    /*
    |--------------------------------------------------------------------------
    | COUNT REVIEWS
    |--------------------------------------------------------------------------
    */

   
public function count_reviews($status = NULL, $search = '')
{
    $this->db->from('reviews');

    $this->db->join(
        'users',
        'users.id = reviews.user_id',
        'left'
    );

    // Status filter
    if ($status !== NULL && $status !== '') {
        $this->db->where('reviews.status', $status);
    }

    // Search functionality
    if ($search !== '') {
        $this->db->group_start();

        $this->db->like('users.name', $search);
        $this->db->or_like('users.email', $search);
        $this->db->or_like('reviews.tmdb_movie_id', $search);
        $this->db->or_like('reviews.title', $search);
        $this->db->or_like('reviews.review', $search);

        $this->db->group_end();
    }

    return (int) $this->db->count_all_results();
}


    /*
    |--------------------------------------------------------------------------
    | GET SINGLE REVIEW
    |--------------------------------------------------------------------------
    */

    public function get_review_by_id($reviewId)
    {
        $this->db->select('
            reviews.*,
            users.name AS user_name,
            users.email AS user_email
        ');

        $this->db->from('reviews');

        $this->db->join(
            'users',
            'users.id = reviews.user_id',
            'left'
        );

        $this->db->where('reviews.id', $reviewId);

        return $this->db->get()->row_array();
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE REVIEW STATUS
    |--------------------------------------------------------------------------
    */

    public function update_review_status($reviewId, $status)
    {
        if (!in_array($status, array('approved', 'rejected'), true)) {
            return FALSE;
        }

        $this->db->where('id', $reviewId);

        return $this->db->update(
            'reviews',
            array('status' => $status)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | APPROVE REVIEW
    |--------------------------------------------------------------------------
    */

    public function approve_review($reviewId)
    {
        return $this->update_review_status($reviewId, 'approved');
    }

    /*
    |--------------------------------------------------------------------------
    | REJECT REVIEW
    |--------------------------------------------------------------------------
    */

    public function reject_review($reviewId)
    {
        return $this->update_review_status($reviewId, 'rejected');
    }

    /*
    |--------------------------------------------------------------------------
    | DELETE REVIEW
    |--------------------------------------------------------------------------
    */

    public function delete_review($reviewId)
    {
        $this->db->trans_begin();

        $this->db->where('review_id', $reviewId);
        $this->db->delete('review_votes');

        $this->db->where('id', $reviewId);
        $this->db->delete('reviews');

        if ($this->db->trans_status() === FALSE) {
            $this->db->trans_rollback();
            return FALSE;
        }

        $this->db->trans_commit();

        return TRUE;
    }
}
