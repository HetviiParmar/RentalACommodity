import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <h1 className="hero-title">Rent Properties, Cars & Two-Wheelers</h1>
          <p className="hero-subtitle">
            Find the perfect rental for your needs. Browse thousands of properties and vehicles.
          </p>
          <div className="hero-actions">
            <Link to="/listings" className="btn btn-primary btn-large">
              Browse Listings
            </Link>
            <Link to="/register" className="btn btn-outline btn-large">
              Start Selling
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories">
        <div className="container">
          <h2 className="section-title">What are you looking for?</h2>
          <div className="category-grid">
            <Link to="/listings?category=property" className="category-card">
              <div className="category-icon">🏠</div>
              <h3>Properties</h3>
              <p>Houses, apartments, and more</p>
            </Link>
            <Link to="/listings?category=car" className="category-card">
              <div className="category-icon">🚗</div>
              <h3>Cars</h3>
              <p>Sedans, SUVs, and luxury vehicles</p>
            </Link>
            <Link to="/listings?category=two-wheeler" className="category-card">
              <div className="category-icon">🏍️</div>
              <h3>Two-Wheelers</h3>
              <p>Bikes and scooters</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Why Choose RentalCommodity?</h2>
          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon">✅</div>
              <h3>Verified Listings</h3>
              <p>All listings are verified for your safety</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💳</div>
              <h3>Secure Payments</h3>
              <p>Safe and encrypted payment processing</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📧</div>
              <h3>Instant Confirmation</h3>
              <p>Get booking confirmation via email</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3>Protection</h3>
              <p>Comprehensive insurance coverage</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
