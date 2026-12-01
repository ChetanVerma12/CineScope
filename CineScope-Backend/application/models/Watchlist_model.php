
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Watchlist_model extends CI_Model
{
    public function __construct()
    {
        parent::__construct();
        $this->load->database();
    }

    /*
    |--------------------------------------------------------------------------
    | Get User Watchlist
    |--------------------------------------------------------------------------
    */

    public function getWatchlist($userId)
    {
        return $this->db
            ->select('id, user_id, tmdb_movie_id, created_at')
            ->from('watchlists')
            ->where('user_id', $userId)
            ->order_by('created_at', 'DESC')
            ->get()
            ->result();
    }

    /*
    |--------------------------------------------------------------------------
    | Check Movie Exists In Watchlist
    |--------------------------------------------------------------------------
    */

    public function isMovieInWatchlist($userId, $movieId)
    {
        return $this->db
            ->where('user_id', $userId)
            ->where('tmdb_movie_id', $movieId)
            ->count_all_results('watchlists') > 0;
    }

    /*
    |--------------------------------------------------------------------------
    | Add Movie To Watchlist
    |--------------------------------------------------------------------------
    */

    public function addToWatchlist($userId, $movieId)
    {
        // Prevent duplicate movie entries
        if ($this->isMovieInWatchlist($userId, $movieId)) {
            return array(
                'success' => false,
                'message' => 'Movie already exists in your watchlist.'
            );
        }

        $data = array(
            'user_id' => $userId,
            'tmdb_movie_id' => $movieId
        );

        $inserted = $this->db->insert('watchlists', $data);

        if (!$inserted) {
            return array(
                'success' => false,
                'message' => 'Unable to add movie to watchlist.'
            );
        }

        return array(
            'success' => true,
            'message' => 'Movie added to watchlist successfully.',
            'id' => $this->db->insert_id()
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Remove Movie From Watchlist
    |--------------------------------------------------------------------------
    */

    public function removeFromWatchlist($userId, $movieId)
    {
        $this->db
            ->where('user_id', $userId)
            ->where('tmdb_movie_id', $movieId)
            ->delete('watchlists');

        return $this->db->affected_rows() > 0;
    }

}
