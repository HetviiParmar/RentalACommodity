import React from 'react';

const StarRatingDisplay = ({ rating, size = 16 }) => {
  if (!rating && rating !== 0) {
    rating = 0;
  }

  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

  const starStyle = {
    color: '#FBBF24',
    fontSize: `${size}px`,
    marginRight: 2,
  };

  const emptyStyle = { ...starStyle, color: '#D1D5DB' };

  return (
    <span aria-label={`Rated ${rating.toFixed ? rating.toFixed(1) : rating} out of 5 stars`}>
      {Array.from({ length: fullStars }).map((_, i) => (
        <span key={`full-${i}`} style={starStyle}>
          ★
        </span>
      ))}
      {hasHalf && (
        <span key="half" style={starStyle}>
          ★
        </span>
      )}
      {Array.from({ length: emptyStars }).map((_, i) => (
        <span key={`empty-${i}`} style={emptyStyle}>
          ★
        </span>
      ))}
    </span>
  );
};

export default StarRatingDisplay;
