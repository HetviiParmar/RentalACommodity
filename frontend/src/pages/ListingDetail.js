import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { listingService, reviewService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ListingReviewsSection from '../components/ListingReviewsSection';

const ListingDetail = () => {
  const { id } = useParams();
  const { user, isSeller } = useAuth();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  const isOwner =
    isSeller &&
    listing &&
    listing.seller &&
    (listing.seller._id === user?._id || listing.seller === user?._id);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const data = await listingService.getListing(id);
        setListing(data);
      } catch (err) {
        setError(err.message || 'Failed to load listing');
      } finally {
        setLoading(false);
      }
    };

    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        const items = await reviewService.getListingReviews(id);
        setReviews(items || []);
      } catch (err) {
        // reviews are non-critical for viewing listing
        // eslint-disable-next-line no-console
        console.error('Failed to load reviews', err);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchListing();
    fetchReviews();
  }, [id]);

  const handleToggleActive = async () => {
    if (!listing) return;
    try {
      setUpdatingStatus(true);
      const updated = await listingService.updateListing(listing._id, {
        isActive: !listing.isActive,
      });
      setListing(updated);
    } catch (err) {
      setError(err.message || 'Failed to update listing status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const formatPrice = (value) => {
    if (!value && value !== 0) return '-';
    return `₹${value.toLocaleString()}`;
  };

  const handleSubmitReview = async ({ rating, text }) => {
    if (!listing) return;
    try {
      const payload = {
        listingId: listing._id,
        rating,
        comment: text,
      };
      const newReview = await reviewService.createReview(payload);
      setReviews((prev) => [newReview, ...prev]);

      if (listing.rating) {
        const currentCount = listing.rating.count || 0;
        const currentAvg = listing.rating.average || 0;
        const newCount = currentCount + 1;
        const newAvg = (currentAvg * currentCount + rating) / newCount;
        setListing({
          ...listing,
          rating: { average: newAvg, count: newCount },
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to submit review');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '50px' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ marginTop: '50px' }}>
        <p className="text-error">{error}</p>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="container" style={{ marginTop: '50px' }}>
        <p>Listing not found.</p>
      </div>
    );
  }

  const mainImage = listing.images && listing.images.length > 0 ? listing.images[0] : null;
  const otherImages = listing.images && listing.images.length > 1 ? listing.images.slice(1, 4) : [];

  const spec = listing.specifications || {};

  return (
    <div className="listing-detail-page">
      {/* Hero */}
      <section className="listing-detail-hero">
        <div className="container">
          <p className="listing-detail-breadcrumb">
            <Link to="/listings">Browse rentals</Link> / {listing.category}{' '}
            / {listing.location?.city}
          </p>
          <h1 className="listing-detail-title">{listing.title}</h1>
          <div className="listing-detail-meta">
            <span>
              {listing.location?.address}, {listing.location?.city}, {listing.location?.state}
            </span>
            <span className="listing-detail-rating">
              <span className="stars">★</span>{' '}
              {listing.rating?.average?.toFixed(1) || 'New'}
              {listing.rating?.count ? ` · ${listing.rating.count} review(s)` : ''}
            </span>
          </div>
        </div>
      </section>

      {/* Layout */}
      <div className="container listing-detail-layout">
        {/* Left: gallery + details */}
        <div className="listing-detail-main">
          {/* Gallery */}
          <div className="listing-detail-gallery card">
            <div className="listing-detail-gallery-main">
              {mainImage ? (
                <img src={mainImage} alt={listing.title} />
              ) : (
                <div className="listing-detail-gallery-placeholder">
                  <span>
                    {listing.category === 'car'
                      ? '🚗 Car'
                      : listing.category === 'two-wheeler'
                      ? '🏍️ Two-wheeler'
                      : '🏠 Property'}
                  </span>
                </div>
              )}
            </div>
            {otherImages.length > 0 && (
              <div className="listing-detail-gallery-thumbs">
                {otherImages.map((img, idx) => (
                  <img key={idx} src={img} alt={`${listing.title} ${idx + 2}`} />
                ))}
              </div>
            )}
          </div>

          {/* Key info cards (changes slightly by category) */}
          <div className="listing-detail-keyinfo">
            <div className="card">
              <h3>Overview</h3>
              <p>{listing.description}</p>
            </div>

            <div className="card listing-detail-specs">
              <h3>Details</h3>
              <div className="listing-detail-specs-grid">
                {listing.category === 'property' && (
                  <>
                    {spec.bedrooms && (
                      <div>
                        <span className="label">Bedrooms</span>
                        <span className="value">{spec.bedrooms}</span>
                      </div>
                    )}
                    {spec.bathrooms && (
                      <div>
                        <span className="label">Bathrooms</span>
                        <span className="value">{spec.bathrooms}</span>
                      </div>
                    )}
                    {spec.area && (
                      <div>
                        <span className="label">Area</span>
                        <span className="value">{spec.area} sq ft</span>
                      </div>
                    )}
                    {spec.furnished != null && (
                      <div>
                        <span className="label">Furnished</span>
                        <span className="value">{spec.furnished ? 'Yes' : 'No'}</span>
                      </div>
                    )}
                  </>
                )}

                {listing.category !== 'property' && (
                  <>
                    {spec.make && (
                      <div>
                        <span className="label">Make</span>
                        <span className="value">{spec.make}</span>
                      </div>
                    )}
                    {spec.model && (
                      <div>
                        <span className="label">Model</span>
                        <span className="value">{spec.model}</span>
                      </div>
                    )}
                    {spec.year && (
                      <div>
                        <span className="label">Year</span>
                        <span className="value">{spec.year}</span>
                      </div>
                    )}
                    {spec.fuelType && (
                      <div>
                        <span className="label">Fuel</span>
                        <span className="value">{spec.fuelType}</span>
                      </div>
                    )}
                    {spec.transmission && (
                      <div>
                        <span className="label">Transmission</span>
                        <span className="value">{spec.transmission}</span>
                      </div>
                    )}
                    {spec.seatingCapacity && (
                      <div>
                        <span className="label">Seats</span>
                        <span className="value">{spec.seatingCapacity}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {(listing.amenities && listing.amenities.length > 0) && (
              <div className="card">
                <h3>Amenities</h3>
                <div className="listing-detail-chips">
                  {listing.amenities.map((a, idx) => (
                    <span key={idx} className="chip">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(listing.rules && listing.rules.length > 0) && (
              <div className="card">
                <h3>House Rules</h3>
                <ul className="listing-detail-rules">
                  {listing.rules.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="card">
              <h3>Location</h3>
              <p>
                {listing.location?.address}, {listing.location?.city},{' '}
                {listing.location?.state} - {listing.location?.pincode}
              </p>
              <p className="listing-detail-map-placeholder">
                Map view coming soon.
              </p>
            </div>
          </div>
        </div>

        {/* Right: booking/seller panel */}
        <aside className="listing-detail-sidebar">
          {/* Buyer booking card (for non-owner) */}
          {!isOwner && (
            <div className="card listing-detail-booking-card">
              <div className="listing-detail-price-row">
                <span className="price">{formatPrice(listing.price?.daily)}</span>
                <span className="per">/ day</span>
              </div>
              {listing.price?.weekly && (
                <p className="subprice">{formatPrice(listing.price.weekly)} / week</p>
              )}
              {listing.price?.monthly && (
                <p className="subprice">{formatPrice(listing.price.monthly)} / month</p>
              )}

              <p className="listing-detail-availability">
                Status:{' '}
                <strong>
                  {listing.isActive && listing.availability?.status === 'available'
                    ? 'Available'
                    : 'Not available'}
                </strong>
              </p>

              <p className="listing-detail-note">
                Select your dates and complete payment on the next step.
              </p>

              <Link to={`/payment/${listing._id}`} className="btn btn-primary">
                Book now
              </Link>
            </div>
          )}

          {/* Seller-owner management card */}
          {isOwner && (
            <div className="card listing-detail-host-card">
              <h3>Host controls</h3>
              <p className="listing-detail-host-status">
                Status:{' '}
                <span className={listing.isActive ? 'text-success' : 'text-error'}>
                  {listing.isActive ? 'Active' : 'Paused'}
                </span>
              </p>
              <button
                className="btn btn-secondary mb-2"
                onClick={handleToggleActive}
                disabled={updatingStatus}
              >
                {updatingStatus
                  ? 'Updating...'
                  : listing.isActive
                  ? 'Pause listing'
                  : 'Activate listing'}
              </button>
              <p className="listing-detail-host-meta">
                Views: {listing.viewCount || 0}
              </p>
              <p className="listing-detail-host-meta">
                Created:{' '}
                {listing.createdAt
                  ? new Date(listing.createdAt).toLocaleDateString()
                  : '-'}
              </p>
              <p className="listing-detail-host-hint">
                To edit this listing, go to your Seller Dashboard or use the button below.
              </p>
              <Link
                to={`/seller/listings/${listing._id}/edit`}
                className="btn btn-outline mt-2"
              >
                Edit listing
              </Link>
            </div>
          )}

          {/* Host info (visible to all) */}
          <div className="card listing-detail-host-info">
            <h3>Hosted by</h3>
            <p className="host-name">{listing.seller?.name || 'Host'}</p>
            <p className="host-contact">
              {listing.seller?.contactInfo?.phone && (
                <span>Phone: {listing.seller.contactInfo.phone}</span>
              )}
              <br />
              {listing.seller?.contactInfo?.city && (
                <span>Based in {listing.seller.contactInfo.city}</span>
              )}
            </p>
          </div>
        </aside>
      </div>

      {/* Reviews section */}
      <ListingReviewsSection
        reviews={reviews}
        averageRating={listing.rating?.average}
        reviewCount={listing.rating?.count}
        onSubmitReview={handleSubmitReview}
        loading={reviewsLoading}
      />
    </div>
  );
};

export default ListingDetail;
