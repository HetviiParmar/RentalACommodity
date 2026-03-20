import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { wishlistService } from '../services/api';

const WishlistPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await wishlistService.getWishlist();
        setItems(data.data || []);
      } catch (e) {
        setError(e.message || 'Failed to load wishlist');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const formatPrice = (value) => {
    if (!value && value !== 0) return '-';
    return `₹${value.toLocaleString()}`;
  };

  const handleRemove = async (id) => {
    try {
      await wishlistService.remove(id);
      setItems((prev) => prev.filter((l) => (l._id || l.id) !== id));
    } catch (e) {
      // could show toast later
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '50px' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="listings-page">
      <div className="listings-hero">
        <div className="container">
          <h1 className="listings-title">My Wishlist</h1>
          <p className="listings-subtitle">
            Items you've saved for later.
          </p>
        </div>
      </div>

      <div className="container listings-content">
        {error && (
          <div className="card mb-3">
            <p className="text-error">{error}</p>
          </div>
        )}

        {items.length === 0 ? (
          <div className="card">
            <p>You haven't added anything to your wishlist yet.</p>
            <button
              className="btn btn-primary mt-2"
              type="button"
              onClick={() => navigate('/listings')}
            >
              Browse listings
            </button>
          </div>
        ) : (
          <section className="listings-grid">
            {items.map((listing) => {
              const imageUrl =
                listing.images && listing.images.length > 0
                  ? listing.images[0]
                  : null;
              const id = listing._id || listing.id;

              return (
                <article key={id} className="listing-card card">
                  <div className="listing-card-image-wrapper">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={listing.title}
                        className="listing-card-image"
                      />
                    ) : (
                      <div className="listing-card-image placeholder">
                        <span className="placeholder-text">
                          {listing.category === 'car'
                            ? '🚗 Car'
                            : listing.category === 'two-wheeler'
                            ? '🏍️ Two-wheeler'
                            : '🏠 Property'}
                        </span>
                      </div>
                    )}
                    <span className="listing-category-badge">
                      {listing.category === 'car'
                        ? 'Car'
                        : listing.category === 'two-wheeler'
                        ? 'Two-wheeler'
                        : 'Property'}
                    </span>
                  </div>

                  <div className="listing-card-body">
                    <h3 className="listing-card-title">{listing.title}</h3>
                    <p className="listing-card-location">
                      {listing.location?.city}, {listing.location?.state}
                    </p>

                    <div className="listing-card-meta">
                      <div className="listing-card-price">
                        {formatPrice(listing.price?.daily)}
                        <span className="listing-card-price-unit"> / day</span>
                      </div>
                      <div className="listing-card-rating">
                        <span className="stars">★</span>
                        <span>
                          {listing.rating?.average?.toFixed(1) || 'New'}
                          {listing.rating?.count
                            ? ` (${listing.rating.count})`
                            : ''}
                        </span>
                      </div>
                    </div>

                    <p className="listing-card-description">
                      {listing.description?.length > 120
                        ? `${listing.description.substring(0, 117)}...`
                        : listing.description}
                    </p>

                    <div className="listing-card-actions">
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => handleRemove(id)}
                      >
                        Remove
                      </button>
                      <Link
                        to={`/listings/${id}`}
                        className="btn btn-outline"
                      >
                        View details
                      </Link>
                      <Link
                        to={`/payment/${id}`}
                        className="btn btn-secondary"
                      >
                        Book now
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
