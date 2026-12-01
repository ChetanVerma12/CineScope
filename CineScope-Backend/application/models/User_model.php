
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class User_model extends CI_Model
{
    public function __construct()
    {
        parent::__construct();
        $this->load->database();
    }

    // Get user profile with account details
    public function getUserProfile($userId)
    {
        $this->db->select(
            'users.id,
             users.name,
             users.email,
             users.status,
             users.email_verified_at,
             users.created_at,
             user_profiles.profile_image,
             user_profiles.bio,
             user_profiles.date_of_birth,
             user_profiles.gender'
        );

        $this->db->from('users');

        $this->db->join(
            'user_profiles',
            'user_profiles.user_id = users.id',
            'left'
        );

        $this->db->where('users.id', $userId);

        return $this->db->get()->row();
    }

    // Update user name
    public function updateUserName($userId, $name)
    {
        return $this->db
            ->where('id', $userId)
            ->update('users', array(
                'name' => $name
            ));
    }

    // Update additional profile information
    public function updateProfileDetails($userId, $profileData)
    {
        $existingProfile = $this->db
            ->get_where('user_profiles', array(
                'user_id' => $userId
            ))
            ->row();

        if ($existingProfile) {
            return $this->db
                ->where('user_id', $userId)
                ->update('user_profiles', $profileData);
        }

        $profileData['user_id'] = $userId;

        return $this->db->insert('user_profiles', $profileData);
    }
}
