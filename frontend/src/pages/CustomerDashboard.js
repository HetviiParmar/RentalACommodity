import React, { useEffect, useState } from 'react';
import { dashboardService } from '../services/api';

const CustomerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const result = await dashboardService.getCustomerDashboard();
        setData(result);
      } catch (err) {
        setError(err.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '50px' }}>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ marginTop: '50px' }}>
        <p style={{ color: 'red' }}>{error}</p>
      </div>
    );
  }

  const { overview, bookings, payments, reviews, profile } = data || {};

  return (
    <div className="container" style={{ marginTop: '50px' }}>
      <h1>My Dashboard</h1>

      {/* Overview Cards */}
      <section style={{ marginTop: '30px' }}>
        <h2>Overview</h2>
        <div className="row">
          <div className="col-md-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Active Bookings</h5>
                <p className="card-text h4">{overview?.activeBookings ?? 0}</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Upcoming Check-ins</h5>
                <p className="card-text h4">{overview?.upcomingCheckins ?? 0}</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Total Spent</h5>
                <p className="card-text h4">₹{overview?.totalSpent ?? 0}</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Wishlist Items</h5>
                <p className="card-text h4">{overview?.wishlistCount ?? 0}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wishlist snippet */}
      <section style={{ marginTop: '40px' }}>
        <h2>My Wishlist</h2>
        {overview?.wishlistCount ? (
          <p>You have {overview.wishlistCount} item(s) in your wishlist. <a href="/wishlist">View all</a></p>
        ) : (
          <p>No items in wishlist yet. Start exploring on the <a href="/listings">Browse</a> page.</p>
        )}
      </section>

      {/* My Rentals */}
      <section style={{ marginTop: '40px' }}>
        <h2>My Rentals</h2>
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Total</th>
                <th>Invoice</th>
              </tr>
            </thead>
            <tbody>
              {bookings && bookings.length > 0 ? (
                bookings.map((b) => (
                  <tr key={b.id}>
                    <td>{b.itemName}</td>
                    <td>{b.category}</td>
                    <td>{new Date(b.startDate).toLocaleDateString()}</td>
                    <td>{new Date(b.endDate).toLocaleDateString()}</td>
                    <td>{b.status}</td>
                    <td>₹{b.totalAmount}</td>
                    <td>
                      {b.invoicePath ? (
                        <a href={b.invoicePath} target="_blank" rel="noopener noreferrer">
                          View invoice
                        </a>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">No bookings found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Payments */}
      <section style={{ marginTop: '40px' }}>
        <h2>Payments</h2>
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Date</th>
                <th>Item</th>
                <th>Booking</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments && payments.length > 0 ? (
                payments.map((p) => (
                  <tr key={p.id}>
                    <td>{new Date(p.date).toLocaleDateString()}</td>
                    <td>{p.itemName}</td>
                    <td>{p.bookingRef}</td>
                    <td>₹{p.amount}</td>
                    <td>{p.status}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No payments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reviews */}
      <section style={{ marginTop: '40px' }}>
        <h2>My Reviews</h2>
        {reviews && reviews.length > 0 ? (
          <div className="row">
            {reviews.map((r) => (
              <div className="col-md-4" key={r.id}>
                <div className="card mb-3">
                  <div className="card-body">
                    <h5 className="card-title">{r.itemName}</h5>
                    <p>Rating: {r.rating} / 5</p>
                    <p>{r.comment}</p>
                    {r.sellerReply && (
                      <p className="text-muted">Seller reply: {r.sellerReply}</p>
                    )}
                    <small className="text-muted">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No reviews yet.</p>
        )}
      </section>

      {/* Profile */}
      <section style={{ marginTop: '40px', marginBottom: '40px' }}>
        <h2>Profile</h2>
        {profile ? (
          <div className="row">
            <div className="col-md-4">
              <h5>Personal Info</h5>
              <p>Name: {profile.name}</p>
              <p>Email: {profile.email}</p>
            </div>
            <div className="col-md-4">
              <h5>Contact</h5>
              <p>Phone: {profile.contactInfo?.phone || 'N/A'}</p>
              <p>Address: {profile.contactInfo?.address || 'N/A'}</p>
            </div>
            <div className="col-md-4">
              <h5>ID Verification</h5>
              <p>Status: {profile.idVerificationStatus}</p>
            </div>
          </div>
        ) : (
          <p>Profile information not available.</p>
        )}
      </section>
    </div>
  );
};

export default CustomerDashboard;
