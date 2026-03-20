import React, { useEffect, useState } from 'react';
import { dashboardService } from '../services/api';

const SellerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const result = await dashboardService.getSellerDashboard();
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

  const { overview, listings, bookingRequests, transactions, reviews } = data || {};

  return (
    <div className="container" style={{ marginTop: '50px' }}>
      <h1>Seller Dashboard</h1>

      {/* Overview Cards */}
      <section style={{ marginTop: '30px' }}>
        <h2>Overview</h2>
        <div className="row">
          <div className="col-md-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Total Listings</h5>
                <p className="card-text h4">{overview?.totalListings ?? 0}</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Active Rentals</h5>
                <p className="card-text h4">{overview?.activeRentals ?? 0}</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Monthly Earnings</h5>
                <p className="card-text h4">₹{overview?.monthlyEarnings ?? 0}</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Pending Requests</h5>
                <p className="card-text h4">{overview?.pendingRequests ?? 0}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* My Listings */}
      <section style={{ marginTop: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>My Listings</h2>
          <a href="/seller/listings/new" className="btn btn-secondary">
            + Add item
          </a>
        </div>
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Price / day</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings && listings.length > 0 ? (
                listings.map((l) => (
                  <tr key={l.id}>
                    <td>{l.title}</td>
                    <td>{l.category}</td>
                    <td>₹{l.pricePerDay}</td>
                    <td>{l.isActive ? 'Active' : 'Paused'}</td>
                    <td>
                      <a
                        href={`/seller/listings/${l.id}/edit`}
                        className="btn btn-outline btn-sm"
                      >
                        Edit
                      </a>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">No listings found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Booking Requests */}
      <section style={{ marginTop: '40px' }}>
        <h2>Booking Requests</h2>
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Buyer</th>
                <th>Item</th>
                <th>Period</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookingRequests && bookingRequests.length > 0 ? (
                bookingRequests.map((r) => (
                  <tr key={r.id}>
                    <td>{r.buyerName}</td>
                    <td>{r.itemName}</td>
                    <td>
                      {new Date(r.startDate).toLocaleDateString()} -{' '}
                      {new Date(r.endDate).toLocaleDateString()}
                    </td>
                    <td>₹{r.totalPrice}</td>
                    <td>{r.status}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No booking requests.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Earnings / Transactions */}
      <section style={{ marginTop: '40px' }}>
        <h2>Earnings</h2>
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Date</th>
                <th>Amount</th>
                <th>Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions && transactions.length > 0 ? (
                transactions.map((t) => (
                  <tr key={t.id}>
                    <td>{new Date(t.date).toLocaleDateString()}</td>
                    <td>₹{t.amount}</td>
                    <td>{t.type}</td>
                    <td>{t.status}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">No transactions yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reviews */}
      <section style={{ marginTop: '40px', marginBottom: '40px' }}>
        <h2>Reviews</h2>
        {reviews && reviews.length > 0 ? (
          <div className="row">
            {reviews.map((r) => (
              <div className="col-md-4" key={r.id}>
                <div className="card mb-3">
                  <div className="card-body">
                    <h5 className="card-title">{r.itemName}</h5>
                    <p>From: {r.buyerName}</p>
                    <p>Rating: {r.rating} / 5</p>
                    <p>{r.comment}</p>
                    {r.sellerReply && (
                      <p className="text-muted">Reply: {r.sellerReply}</p>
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
    </div>
  );
};

export default SellerDashboard;
