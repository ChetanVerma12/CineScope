
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Ratings_model extends CI_Model
{
    // Get all ratings of a user
    public function getRatings($userId)
    {
        return $this->db
            ->where('user_id', $userId)
            ->order_by('updated_at', 'DESC')
            ->get('ratings')
            ->result_array();
    }

    // Get rating of a particular movie by a user
    public function getMovieRating($userId, $movieId)
    {
        return $this->db
            ->where('user_id', $userId)
            ->where('tmdb_movie_id', $movieId)
            ->get('ratings')
            ->row_array();
    }

    // Add new rating or update existing rating
    public function saveRating($userId, $movieId, $rating)
    {
        $existingRating = $this->getMovieRating(
            $userId,
            $movieId
        );

        $data = array(
            'user_id'      => $userId,
            'tmdb_movie_id' => $movieId,
            'rating'       => $rating
        );

        if ($existingRating) {

            return $this->db
                ->where('user_id', $userId)
                ->where('tmdb_movie_id', $movieId)
                ->update('ratings', array(
                    'rating' => $rating
                ));

        }

        return $this->db->insert('ratings', $data);
    }

    // Remove a user's rating for a movie
    public function removeRating($userId, $movieId)
    {
        return $this->db
            ->where('user_id', $userId)
            ->where('tmdb_movie_id', $movieId)
            ->delete('ratings');
    }
}
