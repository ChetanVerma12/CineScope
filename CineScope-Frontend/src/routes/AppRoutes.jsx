
import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import AdminLayout from "../layouts/AdminLayout";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";

// User Pages
import Home from "../pages/Home";
import Search from "../pages/Search";
import MovieDetails from "../pages/MovieDetails";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import Profile from "../pages/Profile";
import Watchlist from "../pages/Watchlist";
import Favourites from "../pages/Favourites";
import Ratings from "../pages/Ratings";
import Reviews from "../pages/Reviews";
import WriteReview from "../pages/WriteReview";
import NotFound from "../pages/NotFound";

// Admin Pages
import AdminDashboard from "../admin/pages/AdminDashboard";
import AdminMovies from "../admin/pages/AdminMovies";
import AdminUsers from "../admin/pages/AdminUsers";
import AdminRatings from "../admin/pages/AdminRatings";
import AdminReviews from "../admin/pages/AdminReviews";

function AppRoutes() {

    return (
        <BrowserRouter>
            <Routes>

                {/* Public Website */}
                <Route element={<MainLayout />}>

                    <Route path="/" element={<Home />} />

                    <Route path="/movies" element={<Search />} />

                    <Route
                        path="/movie/:id"
                        element={<MovieDetails />}
                    />

                    {/* Protected User Pages */}
                    <Route element={<ProtectedRoute />}>

                        <Route
                            path="/movie/:id/review"
                            element={<WriteReview />}
                        />

                        <Route
                            path="/profile"
                            element={<Profile />}
                        />

                        <Route
                            path="/watchlist"
                            element={<Watchlist />}
                        />

                        <Route
                            path="/favourites"
                            element={<Favourites />}
                        />

                        <Route
                            path="/ratings"
                            element={<Ratings />}
                        />

                        <Route
                            path="/reviews"
                            element={<Reviews />}
                        />

                    </Route>

                </Route>

                {/* Guest Only Pages */}
                <Route element={<GuestRoute />}>

                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Register />} />

                </Route>

                {/* Password Recovery Pages */}
                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/reset-password/:token"
                    element={<ResetPassword />}
                />

                {/* Admin Panel - Admin Role Only */}
                <Route
                    element={
                        <ProtectedRoute allowedRoles={["admin"]} />
                    }
                >

                    <Route path="/admin" element={<AdminLayout />}>

                        <Route
                            path="dashboard"
                            element={<AdminDashboard />}
                        />

                        <Route
                            path="movies"
                            element={<AdminMovies />}
                        />

                        <Route
                            path="users"
                            element={<AdminUsers />}
                        />

                        <Route
                            path="ratings"
                            element={<AdminRatings />}
                        />

                        <Route
                            path="reviews"
                            element={<AdminReviews />}
                        />

                    </Route>

                </Route>

                {/* 404 Page */}
                <Route path="*" element={<NotFound />} />

            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;
