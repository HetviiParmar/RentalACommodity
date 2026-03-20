import React, { useState } from 'react';

const StarRatingInput = ({ value, onChange }) => {
  const [hover, setHover] = useState(0);

  return (
    <div className="rating-input" aria-label="Select rating from 1 to 5 stars">
      {Array.from({ length: 5 }).map((_, index) => {
        const starValue = index + 1;
        const isActive = starValue <= (hover || value);
        return (
          <button
            key={starValue}
            type="button"
            className={`rating-star ${isActive ? 'rating-star--active' : ''}`}
            onClick={() => onChange(starValue)}
            onMouseEnter={() => setHover(starValue)}
            onMouseLeave={() => setHover(0)}
          >
            ★
          </button>
        );
      })}
    </div>
  );
};

export default StarRatingInput;
