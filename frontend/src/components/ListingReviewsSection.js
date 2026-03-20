import React from 'react';
import StarRatingDisplay from './StarRatingDisplay';
import ReviewForm from './ReviewForm';

const ListingReviewsSection = ({ reviews, averageRating, reviewCount, onSubmitReview, loading }) => {
  const total = reviewCount ?? reviews.length;
  const avg = averageRating ?? (total ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0);

  return (
    <section className="listing-reviews" style={{ marginTop: 40, marginBottom: 40 }}>
      <div className="container">
        <div className="reviews-header">
          <h2 className="section-title" style={{ textAlign: 'left', marginBottom: 8 }}>
            Reviews
          </h2>
          <div className="reviews-summary">
            <StarRatingDisplay rating={avg} size={18} />
            <span className="reviews-summary-text">
              {total > 0
                ? `${avg.toFixed(1)} · ${total} review${total > 1 ? 's' : ''}`
                : 'No reviews yet'}
            </span>
          </div>
        </div>

        <div className="reviews-layout">
          <div className="reviews-list">
            {reviews.length > 0 ? (
              reviews.map((rev) => (
                <article key={rev._id} className="review-card card">
                  <div className="review-card-header">
                    <StarRatingDisplay rating={rev.rating} size={16} />
                    <span className="review-meta">
                      {rev.customer?.name || 'Guest'} ·{' '}
                      {rev.createdAt
                        ? new Date(rev.createdAt).toLocaleDateString()
                        : ''}
                    </span>
                  </div>
                  {rev.comment && <p className="review-text">{rev.comment}</p>}
                </article>
              ))
            ) : (
              <p className="muted-text">Be the first to review this listing.</p>
            )}
          </div>

          <div className="reviews-form-wrapper">
            <ReviewForm onSubmit={onSubmitReview} loading={loading} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ListingReviewsSection;
