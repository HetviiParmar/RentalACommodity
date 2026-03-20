import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, isSeller, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="navbar-logo">
          🏠🚗 RentalCommodity
        </Link>

        <div className="navbar-links">
          <Link to="/listings" className="nav-link">Browse</Link>
          
          {isAuthenticated ? (
            <>
              {isSeller ? (
                <>
                  <Link to="/seller/dashboard" className="nav-link">Dashboard</Link>
                  <Link to="/seller/listings/new" className="btn btn-secondary">Add item</Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" className="nav-link">My Bookings</Link>
                  <Link to="/wishlist" className="nav-link">My Wishlist</Link>
                </>
              )}
              <span className="nav-user">Hello, {user?.name}</span>
              <button onClick={handleLogout} className="btn btn-outline">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">Login</Link>
              <Link to="/register" className="btn btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
