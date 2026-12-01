
import { useEffect, useRef, useState } from "react";

import {
    FaUser,
    FaEdit,
    FaCamera,
    FaSpinner,
    FaUpload,
    FaTimes
} from "react-icons/fa";

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
    getUserProfile,
    updateUserProfile,
    uploadProfileImage
} from "../services/userService";

import "../assets/styles/Profile.css";

// Backend base URL for uploaded images
const BACKEND_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/index\.php\/api\/v1\/?$/, "");

const getProfileImageUrl = (imagePath) => {
    if (!imagePath) return "";

    if (imagePath.startsWith("http")) {
        return imagePath;
    }

    return `${BACKEND_BASE_URL}/${imagePath.replace(/^\/+/, "")}`;
};

function Profile() {

    const { refreshUser } = useAuth();

    const fileInputRef = useRef(null);

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const [user, setUser] = useState({
        fullName: "",
        email: "",
        bio: "",
        dateOfBirth: "",
        gender: "",
        joinedDate: "",
        profileImage: ""
    });

    const [activity, setActivity] = useState({
        watchlist: 0,
        favourites: 0,
        ratings: 0,
        reviews: 0
    });

    // Extract complete API data
    // Important: Preserve both user and activity objects
    const extractData = (response) => {
        return response?.data ?? response;
    };

    // Format joining date
    const formatDate = (dateValue) => {

        if (!dateValue) return "Not available";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });
    };

    // Load Profile and Movie Activity
    const loadProfile = async () => {

        try {
            setLoading(true);
            setError("");

            const response = await getUserProfile();

            // Extract complete response data
            const data = extractData(response);

            // Extract user information
            const profile = data?.user ?? data?.profile ?? data;

            setUser({
                fullName: profile?.name ?? "",
                email: profile?.email ?? "",
                bio: profile?.bio ?? "",
                dateOfBirth: profile?.date_of_birth ?? "",
                gender: profile?.gender ?? "",
                joinedDate: formatDate(profile?.created_at),
                profileImage: profile?.profile_image ?? ""
            });

            // Extract activity counts separately
            const stats = data?.activity ?? data?.stats ?? {};

            setActivity({
                watchlist: Number(
                    stats?.watchlist ??
                    stats?.watchlist_count ??
                    0
                ),

                favourites: Number(
                    stats?.favourites ??
                    stats?.favourites_count ??
                    0
                ),

                ratings: Number(
                    stats?.ratings ??
                    stats?.ratings_count ??
                    0
                ),

                reviews: Number(
                    stats?.reviews ??
                    stats?.reviews_count ??
                    0
                )
            });

        } catch (err) {

            console.error("Profile Loading Error:", err);

            setError(
                err?.response?.data?.message ||
                "Unable to load profile. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProfile();
    }, []);

    // Handle Input Changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setUser((previousUser) => ({
            ...previousUser,
            [name]: value
        }));
    };

    // Open file selector
    const handleCameraClick = () => {
        fileInputRef.current?.click();
    };

    // Handle selected image
    const handleImageSelect = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        setError("");
        setSuccess("");

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG and WebP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Image size cannot exceed 2 MB.");
            e.target.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            setImagePreview(reader.result);
            setImageFile(file);
        };

        reader.onerror = () => {
            setError("Unable to preview selected image.");
            e.target.value = "";
        };

        reader.readAsDataURL(file);
    };

    // Cancel selected image
    const handleCancelImage = () => {

        setImageFile(null);
        setImagePreview("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        setError("");
    };

    // Upload profile image
    const handleUploadImage = async () => {

        if (!imageFile) {
            setError("Please select an image first.");
            return;
        }

        try {

            setUploading(true);
            setError("");
            setSuccess("");

            const response = await uploadProfileImage(imageFile);

            if (!response?.status) {
                throw new Error(
                    response?.message || "Image upload failed."
                );
            }

            const uploadedUser = response?.data?.user;

            if (uploadedUser?.profile_image) {
                setUser((previousUser) => ({
                    ...previousUser,
                    profileImage: uploadedUser.profile_image
                }));
            }

            setImageFile(null);
            setImagePreview("");

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            await refreshUser();

            setSuccess("Profile picture updated successfully.");

        } catch (err) {

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to upload profile picture. Please try again."
            );

        } finally {
            setUploading(false);
        }
    };

    // Cancel Editing
    const handleCancel = () => {

        setIsEditing(false);
        setSuccess("");
        setError("");

        loadProfile();
    };

    // Update Profile
    const handleSave = async (e) => {

        e.preventDefault();

        if (!user.fullName.trim()) {
            setError("Full Name is required.");
            return;
        }

        if (user.fullName.trim().length > 100) {
            setError("Full Name cannot exceed 100 characters.");
            return;
        }

        if (user.bio.length > 5000) {
            setError("Bio cannot exceed 5000 characters.");
            return;
        }

        try {

            setSaving(true);
            setError("");
            setSuccess("");

            const response = await updateUserProfile({

                name: user.fullName.trim(),

                bio: user.bio.trim(),

                date_of_birth: user.dateOfBirth || null,

                gender: user.gender

            });

            if (!response?.status) {
                throw new Error(
                    response?.message || "Profile update failed."
                );
            }

            await refreshUser();

            setIsEditing(false);

            await loadProfile();

            setSuccess(
                "Your profile has been updated successfully."
            );

        } catch (err) {

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to update profile. Please try again."
            );

        } finally {
            setSaving(false);
        }
    };

    // Loading Screen
    if (loading) {

        return (
            <section className="profile-page">

                <div className="container profile-loading">

                    <FaSpinner className="loading-spinner" />

                    <p>Loading your profile...</p>

                </div>

            </section>
        );
    }

    // Current image or selected preview
    const displayedImage =
        imagePreview ||
        getProfileImageUrl(user.profileImage);

    return (

        <section className="profile-page">

            <div className="container">

                {/* Profile Header */}
                <div className="profile-header">

                    <h1>My Profile</h1>

                    <p>
                        Manage your CineScope account information.
                    </p>

                </div>

                {/* Error Message */}
                {error && (
                    <div className="profile-message error-message">
                        {error}
                    </div>
                )}

                {/* Success Message */}
                {success && (
                    <div className="profile-message success-message">
                        {success}
                    </div>
                )}

                <div className="profile-card">

                    <div className="profile-cover"></div>

                    {/* Basic Profile Information */}
                    <div className="profile-main">

                        <div className="profile-avatar">

                            {displayedImage ? (

                                <img
                                    src={displayedImage}
                                    alt="Profile"
                                    className="profile-avatar-image"
                                    onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                    }}
                                />

                            ) : (

                                <FaUser />

                            )}

                            {/* Hidden file input */}
                            <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleImageSelect}
                                style={{ display: "none" }}
                            />

                            {/* Camera button */}
                            <button
                                type="button"
                                title="Change profile picture"
                                onClick={handleCameraClick}
                                disabled={uploading}
                            >
                                <FaCamera />
                            </button>

                        </div>

                        <div className="profile-basic-info">

                            <h2>
                                {user.fullName || "CineScope User"}
                            </h2>

                            <p>{user.email}</p>

                            <span>
                                Member since {user.joinedDate}
                            </span>

                        </div>

                        {/* Edit Button */}
                        <button
                            type="button"
                            className="profile-edit-btn"
                            onClick={() => {

                                if (isEditing) {
                                    handleCancel();
                                } else {
                                    setError("");
                                    setSuccess("");
                                    setIsEditing(true);
                                }

                            }}
                            disabled={saving || uploading}
                        >

                            <FaEdit />

                            {isEditing ? "Cancel" : "Edit Profile"}

                        </button>

                    </div>

                    {/* Image Upload Actions */}
                    {imageFile && (

                        <div className="profile-image-actions">

                            <p>
                                Selected image: {imageFile.name}
                            </p>

                            <div className="profile-image-buttons">

                                <button
                                    type="button"
                                    onClick={handleUploadImage}
                                    disabled={uploading}
                                    className="profile-save-btn"
                                >

                                    {uploading ? (
                                        <>
                                            <FaSpinner className="loading-spinner" />
                                            Uploading...
                                        </>
                                    ) : (
                                        <>
                                            <FaUpload />
                                            Upload Picture
                                        </>
                                    )}

                                </button>

                                <button
                                    type="button"
                                    onClick={handleCancelImage}
                                    disabled={uploading}
                                    className="profile-cancel-image-btn"
                                >
                                    <FaTimes />
                                    Cancel
                                </button>

                            </div>

                        </div>

                    )}

                    {/* Personal Information */}
                    <div className="profile-details">

                        <h3>Personal Information</h3>

                        <form onSubmit={handleSave}>

                            <div className="profile-form">

                                {/* Full Name */}
                                <div className="profile-field">

                                    <label htmlFor="fullName">
                                        Full Name
                                    </label>

                                    <input
                                        type="text"
                                        id="fullName"
                                        name="fullName"
                                        value={user.fullName}
                                        onChange={handleChange}
                                        disabled={!isEditing || saving}
                                        placeholder="Enter your full name"
                                        maxLength="100"
                                        required
                                    />

                                </div>

                                {/* Email */}
                                <div className="profile-field">

                                    <label htmlFor="email">
                                        Email Address
                                    </label>

                                    <input
                                        type="email"
                                        id="email"
                                        value={user.email}
                                        disabled
                                    />

                                </div>

                                {/* Date of Birth */}
                                <div className="profile-field">

                                    <label htmlFor="dateOfBirth">
                                        Date of Birth
                                    </label>

                                    <input
                                        type="date"
                                        id="dateOfBirth"
                                        name="dateOfBirth"
                                        value={user.dateOfBirth}
                                        onChange={handleChange}
                                        disabled={!isEditing || saving}
                                        max={new Date().toISOString().split("T")[0]}
                                    />

                                </div>

                                {/* Gender */}
                                <div className="profile-field">

                                    <label htmlFor="gender">
                                        Gender
                                    </label>

                                    <select
                                        id="gender"
                                        name="gender"
                                        value={user.gender}
                                        onChange={handleChange}
                                        disabled={!isEditing || saving}
                                    >

                                        <option value="">
                                            Select Gender
                                        </option>

                                        <option value="Male">
                                            Male
                                        </option>

                                        <option value="Female">
                                            Female
                                        </option>

                                        <option value="Other">
                                            Other
                                        </option>

                                    </select>

                                </div>

                                {/* About Me */}
                                <div className="profile-field full-width">

                                    <label htmlFor="bio">
                                        About Me
                                    </label>

                                    <textarea
                                        id="bio"
                                        name="bio"
                                        value={user.bio}
                                        onChange={handleChange}
                                        disabled={!isEditing || saving}
                                        placeholder="Tell us something about yourself..."
                                        rows="4"
                                        maxLength="5000"
                                    />

                                </div>

                            </div>

                            {/* Save Button */}
                            {isEditing && (

                                <button
                                    type="submit"
                                    className="profile-save-btn"
                                    disabled={saving}
                                >

                                    {saving ? (

                                        <>
                                            <FaSpinner className="loading-spinner" />
                                            Saving...
                                        </>

                                    ) : (

                                        "Save Changes"

                                    )}

                                </button>

                            )}

                        </form>

                    </div>

                    {/* Movie Activity */}
                    <div className="profile-activity">

                        <h3>My Movie Activity</h3>

                        <div className="activity-grid">

                            <Link
                                to="/watchlist"
                                className="activity-item"
                            >
                                <strong>{activity.watchlist}</strong>
                                <span>Watchlist</span>
                            </Link>

                            <Link
                                to="/favourites"
                                className="activity-item"
                            >
                                <strong>{activity.favourites}</strong>
                                <span>Favourites</span>
                            </Link>

                            <Link
                                to="/ratings"
                                className="activity-item"
                            >
                                <strong>{activity.ratings}</strong>
                                <span>Ratings</span>
                            </Link>

                            <Link
                                to="/reviews"
                                className="activity-item"
                            >
                                <strong>{activity.reviews}</strong>
                                <span>Reviews</span>
                            </Link>

                        </div>

                    </div>

                </div>

            </div>

        </section>

    );
}

export default Profile;
