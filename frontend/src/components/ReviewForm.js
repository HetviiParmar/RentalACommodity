import React, { useState } from 'react';
import StarRatingInput from './StarRatingInput';

const ReviewForm = ({ onSubmit, loading }) => {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!rating) {
      setError('Please select a star rating.');
      return;
    }

    if (!text.trim()) {
      setError('Please write a short review.');
      return;
    }

    setError('');
    onSubmit({ rating, text: text.trim() });
  };

  return (
    <form className="review-form card" onSubmit={handleSubmit}>
      <h3 className="review-form-title">Write a review</h3>

      <label className="form-label">Your rating</label>
      <StarRatingInput value={rating} onChange={setRating} />

      <label className="form-label" style={{ marginTop: 16 }}>
        Your review
      </label>
      <textarea
        className="form-input"
        rows={3}
        placeholder="Share details of your experience..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {error && (
        <p className="text-error" style={{ marginTop: 8 }}>
          {error}
        </p>
      )}

      <button
        type="submit"
        className="btn btn-primary"
        style={{ marginTop: 16 }}
        disabled={loading}
      >
        {loading ? 'Submitting...' : 'Submit review'}
      </button>
    </form>
  );
};

export default ReviewForm;
