
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Reviews_model extends CI_Model
{
    private $table = 'reviews';
    private $votes_table = 'review_votes';

     public function __construct()
    {
        parent::__construct();

        // Load Database
        $this->load->database();
    }

    /*
    |--------------------------------------------------------------------------
    | CREATE REVIEW
    |--------------------------------------------------------------------------
    */
    public function create_review($data)
    {
        $inserted = $this->db->insert($this->table, $data);

        if (!$inserted) {
            return false;
        }

        return $this->db->insert_id();
    }

    /*
    |--------------------------------------------------------------------------
    | GET APPROVED MOVIE REVIEWS
    |--------------------------------------------------------------------------
    */
    public function get_movie_reviews($movie_id, $limit = 10, $offset = 0)
    {
        $this->db->select('
            reviews.*,
            users.name AS user_name
        ');

        $this->db->from($this->table);
        $this->db->join('users', 'users.id = reviews.user_id');
        $this->db->where('reviews.tmdb_movie_id', $movie_id);
        $this->db->where('reviews.status', 'approved');
        $this->db->order_by('reviews.created_at', 'DESC');
        $this->db->limit($limit, $offset);

        return $this->db->get()->result_array();
    }

    /*
    |--------------------------------------------------------------------------
    | COUNT APPROVED MOVIE REVIEWS
    |--------------------------------------------------------------------------
    */
    public function count_movie_reviews($movie_id)
    {
        $this->db->where('tmdb_movie_id', $movie_id);
        $this->db->where('status', 'approved');

        return $this->db->count_all_results($this->table);
    }

    /*
    |--------------------------------------------------------------------------
    | GET USER'S REVIEWS
    |--------------------------------------------------------------------------
    */
    public function get_my_reviews($user_id, $limit = 10, $offset = 0)
    {
        $this->db->select('
            reviews.*,
            users.name AS user_name
        ');

        $this->db->from($this->table);
        $this->db->join('users', 'users.id = reviews.user_id');
        $this->db->where('reviews.user_id', $user_id);
        $this->db->order_by('reviews.created_at', 'DESC');
        $this->db->limit($limit, $offset);

        return $this->db->get()->result_array();
    }

    /*
    |--------------------------------------------------------------------------
    | COUNT USER'S REVIEWS
    |--------------------------------------------------------------------------
    */
    public function count_my_reviews($user_id)
    {
        $this->db->where('user_id', $user_id);

        return $this->db->count_all_results($this->table);
    }

    /*
    |--------------------------------------------------------------------------
    | GET REVIEW BY ID
    |--------------------------------------------------------------------------
    */
    public function get_review_by_id($review_id)
    {
        return $this->db
            ->where('id', $review_id)
            ->get($this->table)
            ->row_array();
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE USER'S REVIEW
    |--------------------------------------------------------------------------
    */
    public function update_review($review_id, $user_id, $data)
    {
        $this->db->where('id', $review_id);
        $this->db->where('user_id', $user_id);

        return $this->db->update($this->table, $data);
    }

    /*
    |--------------------------------------------------------------------------
    | DELETE USER'S REVIEW
    |--------------------------------------------------------------------------
    */
    public function delete_review($review_id, $user_id)
    {
        $this->db->trans_begin();

        // Verify review ownership before deleting anything
        $existing_review = $this->db
            ->where('id', $review_id)
            ->where('user_id', $user_id)
            ->get($this->table)
            ->row_array();

        if (!$existing_review) {
            $this->db->trans_rollback();
            return false;
        }

        // Delete associated votes
        $this->db->where('review_id', $review_id);
        $this->db->delete($this->votes_table);

        // Delete the review
        $this->db->where('id', $review_id);
        $this->db->where('user_id', $user_id);
        $this->db->delete($this->table);

        if ($this->db->trans_status() === FALSE) {
            $this->db->trans_rollback();
            return false;
        }

        $this->db->trans_commit();

        return true;
    }

    /*
    |--------------------------------------------------------------------------
    | SAVE OR UPDATE REVIEW VOTE
    |--------------------------------------------------------------------------
    */
    public function save_review_vote($review_id, $user_id, $vote)
    {
        if (!in_array($vote, array('helpful', 'not_helpful'), true)) {
            return false;
        }

        $existing_vote = $this->db
            ->where('review_id', $review_id)
            ->where('user_id', $user_id)
            ->get($this->votes_table)
            ->row_array();

        if ($existing_vote) {
            $this->db->where('id', $existing_vote['id']);

            return $this->db->update(
                $this->votes_table,
                array('vote' => $vote)
            );
        }

        return $this->db->insert(
            $this->votes_table,
            array(
                'review_id' => $review_id,
                'user_id'   => $user_id,
                'vote'      => $vote
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET REVIEW VOTE COUNTS
    |--------------------------------------------------------------------------
    */
    public function get_review_vote_counts($review_id)
    {
        $this->db->select("
            COALESCE(SUM(CASE
                WHEN vote = 'helpful' THEN 1 ELSE 0
            END), 0) AS helpful,

            COALESCE(SUM(CASE
                WHEN vote = 'not_helpful' THEN 1 ELSE 0
            END), 0) AS not_helpful
        ", false);

        return $this->db
            ->where('review_id', $review_id)
            ->get($this->votes_table)
            ->row_array();
    }
}
