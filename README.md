
# 🎬 CineScope – Movie Discovery & Review Platform

CineScope is a full-stack movie discovery and review platform inspired by IMDb. It allows users to explore movies, view movie details, rate movies, write reviews, and manage their watchlist. It also provides an Admin Panel to manage users, movies, ratings, and reviews.

## 🚀 Features

### 👤 User Features
- User Registration and Login
- JWT-based Authentication
- Forgot Password and Reset Password
- Browse and Discover Movies
- Search Movies
- View Movie Details
- Rate Movies
- Write, Edit and Delete Reviews
- Mark Reviews as Helpful
- Manage Watchlist and Favourites
- View Personal Reviews

### 🛠️ Admin Features
- Admin Login
- Admin Dashboard
- User Management
- Manage User Status
- Movie Management
- Ratings Management
- Review Management
- Approve and Reject Reviews
- Delete Reviews

## 💻 Technologies Used

### Frontend
- React.js
- React Router DOM
- Axios
- React Icons
- HTML5
- CSS3

### Backend
- PHP
- CodeIgniter 3
- REST API
- JWT Authentication

### Database
- MySQL

### External API
- TMDB API (The Movie Database)

## 📁 Project Structure

```text
CineScope/
│
├── CineScope-Frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── CineScope-Backend/
│   ├── application/
│   ├── system/
│   ├── index.php
│   └── ...
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/ChetanVerma12/CineScope.git
```

```bash
cd CineScope
```

### 2. Frontend Setup

```bash
cd CineScope-Frontend
npm install
```

Configure the required frontend API settings and TMDB-related credentials using your local environment configuration.

Start the development server:

```bash
npm run dev
```

### 3. Backend Setup

- Copy the `CineScope-Backend` folder into your WAMP `www` directory.
- Configure MySQL database credentials in `application/config/database.php`.
- Create the required MySQL database and import the project database SQL file, if provided.
- Configure the backend API URL and required TMDB credentials.
- Start Apache and MySQL through WAMP.

### 4. Access the Application

Open the frontend URL provided by Vite in your browser.

## 🔐 Authentication & Security

- JWT-based authentication
- Password hashing using PHP password hashing functions
- Role-based access for User and Admin
- Protected API endpoints

## 🎥 Movie Data

Movie information is integrated using The Movie Database (TMDB) API.

## 👨‍💻 Developer

**Chetan Verma**

GitHub: [ChetanVerma12](https://github.com/ChetanVerma12)

## 📌 Project Status

Completed – Full Stack Movie Discovery & Review Platform.
