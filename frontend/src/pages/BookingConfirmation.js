import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingService } from '../services/api';

const BookingConfirmation = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadBooking = async () => {
      try {
        setLoading(true);
        const data = await bookingService.getBooking(bookingId);
        setBooking(data);
      } catch (e) {
        setError(e.message || 'Failed to load booking');
      } finally {
        setLoading(false);
      }
    };
    loadBooking();
  }, [bookingId]);

  const formatCurrency = (val) => `₹${val.toLocaleString()}`;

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

  if (!booking) {
    return (
      <div className="container" style={{ marginTop: '50px' }}>
        <p>Booking not found.</p>
      </div>
    );
  }

  const listing = booking.listing;
  const period = booking.rentalPeriod;
  const pricing = booking.pricing;

  return (
    <div className="container" style={{ marginTop: '50px', marginBottom: '40px' }}>
      <h1>Booking Confirmed!</h1>
      <p style={{ color: '#4B5563' }}>
        Thank you for your booking. A confirmation email has been sent to you.
      </p>

      <div className="card" style={{ marginTop: '24px' }}>
        <h3>Booking details</h3>
        <p>
          <strong>Booking ID:</strong> {booking.bookingId}
        </p>
        <p>
          <strong>Item:</strong> {listing?.title}
        </p>
        <p>
          <strong>Location:</strong> {listing?.location?.city}, {listing?.location?.state}
        </p>
        <p>
          <strong>Period:</strong> {new Date(period.startDate).toLocaleDateString()} -{' '}
          {new Date(period.endDate).toLocaleDateString()} ({period.duration} day(s))
        </p>
        <p>
          <strong>Total paid:</strong> {formatCurrency(pricing.totalAmount)}
        </p>
      </div>

      <div className="mt-3">
        <Link to="/dashboard" className="btn btn-primary">
          Go to my bookings
        </Link>{' '}
        <Link to="/listings" className="btn btn-outline" style={{ marginLeft: '8px' }}>
          Browse more rentals
        </Link>
      </div>
    </div>
  );
};

export default BookingConfirmation;
