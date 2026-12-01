
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Review_model extends CI_Model
{
    public function __construct()
    {
        parent::__construct();

        $this->load->database();
    }

    /*
    |--------------------------------------------------------------------------
    | Get Approved Reviews For A Movie
    |--------------------------------------------------------------------------
    */

    public function getMovieReviews($movieId, $limit = 20, $offset = 0)
    {
        return $this->db
            ->select('reviews.id, reviews.user_id, reviews.tmdb_movie_id,
                      reviews.title, reviews.review,
                      reviews.contains_spoiler, reviews.created_at,
                      users.name AS user_name')
            ->from('reviews')
            ->join('users', 'users.id = reviews.user_id')
            ->where('reviews.tmdb_movie_id', $movieId)
            ->where('reviews.status', 'approved')
            ->order_by('reviews.created_at', 'DESC')
            ->limit($limit, $offset)
            ->get()
            ->result_array();
    }

    /*
    |--------------------------------------------------------------------------
    | Get Review By ID
    |--------------------------------------------------------------------------
    */

    public function getReviewById($reviewId)
    {
        return $this->db
            ->where('id', $reviewId)
            ->get('reviews')
            ->row_array();
    }

    /*
    |--------------------------------------------------------------------------
    | Create Review
    |--------------------------------------------------------------------------
    */

    public function createReview($data)
    {
        $this->db->insert('reviews', $data);

        return $this->db->insert_id();
    }

    /*
    |--------------------------------------------------------------------------
    | Update Review
    |--------------------------------------------------------------------------
    */

    public function updateReview($reviewId, $userId, $data)
    {
        $this->db
            ->where('id', $reviewId)
            ->where('user_id', $userId)
            ->update('reviews', $data);

        return $this->db->affected_rows() > 0;
    }

    /*
    |--------------------------------------------------------------------------
    | Delete Review
    |--------------------------------------------------------------------------
    */

    public function deleteReview($reviewId, $userId)
    {
        $this->db
            ->where('id', $reviewId)
            ->where('user_id', $userId)
            ->delete('reviews');

        return $this->db->affected_rows() > 0;
    }

    /*
    |--------------------------------------------------------------------------
    | Get Reviews Written By A User
    |--------------------------------------------------------------------------
    */

    public function getUserReviews($userId)
    {
        return $this->db
            ->where('user_id', $userId)
            ->order_by('created_at', 'DESC')
            ->get('reviews')
            ->result_array();
    }

}
