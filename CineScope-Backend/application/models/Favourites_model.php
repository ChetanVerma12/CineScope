
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Favourites_model extends CI_Model
{
    public function __construct()
    {
        parent::__construct();
        $this->load->database();
    }

    // Get all favourites of a user
    public function getFavourites($userId)
    {
        return $this->db
            ->select('id, user_id, tmdb_movie_id, created_at')
            ->from('favourites')
            ->where('user_id', $userId)
            ->order_by('created_at', 'DESC')
            ->get()
            ->result();
    }

    // Check whether movie already exists
    public function isMovieInFavourites($userId, $movieId)
    {
        return $this->db
            ->where('user_id', $userId)
            ->where('tmdb_movie_id', $movieId)
            ->count_all_results('favourites') > 0;
    }

    // Add movie to favourites
    public function addToFavourites($userId, $movieId)
    {
        if ($this->isMovieInFavourites($userId, $movieId)) {
            return [
                'success' => false,
                'message' => 'Movie already exists in your favourites.'
            ];
        }

        $insertData = [
            'user_id'       => $userId,
            'tmdb_movie_id' => $movieId
        ];

        $inserted = $this->db->insert('favourites', $insertData);

        if (!$inserted) {
            return [
                'success' => false,
                'message' => 'Unable to add movie to favourites.'
            ];
        }

        return [
            'success' => true,
            'message' => 'Movie added to favourites successfully.',
            'favourite_id' => $this->db->insert_id()
        ];
    }

    // Remove movie from favourites
    public function removeFromFavourites($userId, $movieId)
    {
        $this->db
            ->where('user_id', $userId)
            ->where('tmdb_movie_id', $movieId)
            ->delete('favourites');

        return $this->db->affected_rows() > 0;
    }
}
