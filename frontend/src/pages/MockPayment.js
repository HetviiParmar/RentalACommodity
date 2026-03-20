import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { bookingService } from '../services/api';

const MockPayment = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state) {
    // If user lands here directly, send them back to listings
    navigate('/listings');
  }

  const {
    listingId,
    listingTitle,
    listingLocation,
    startDate,
    endDate,
    customerDetails,
    pricing,
    paymentIntentId,
  } = state || {};

  const [method, setMethod] = useState('COD');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [otp, setOtp] = useState('');
  const [cardStep, setCardStep] = useState('form'); // 'form' | 'otp'
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const formatCurrency = (val) => `₹${val.toLocaleString()}`;

  const finalizeBooking = async (chosenMethod, statusExtra) => {
    try {
      setProcessing(true);
      setError('');
      const result = await bookingService.confirmBooking({
        paymentIntentId,
        listingId,
        startDate,
        endDate,
        customerDetails,
        paymentMethod: chosenMethod,
        paymentStatus: statusExtra,
      });
      const booking = result;
      navigate(`/booking-confirmation/${booking._id}`);
    } catch (e) {
      setError(e.message || 'Failed to complete booking');
    } finally {
      setProcessing(false);
    }
  };

  const handleCod = async () => {
    await finalizeBooking('COD', 'pending');
  };

  const handleUpi = async (e) => {
    e.preventDefault();
    if (!upiId.trim()) {
      setError('Please enter a dummy UPI ID.');
      return;
    }
    await finalizeBooking('UPI', 'success');
  };

  const handleCardSubmit = (e) => {
    e.preventDefault();
    if (!card.number || !card.expiry || !card.cvv || !card.name) {
      setError('Please fill all mock card fields.');
      return;
    }
    setError('');
    setCardStep('otp');
  };

  const handleOtpVerify = async (e) => {
    e.preventDefault();
    if (!otp.trim()) {
      setError('Enter a dummy OTP to continue.');
      return;
    }
    await finalizeBooking('CARD', 'success');
  };

  if (!pricing) {
    return (
      <div className="container" style={{ marginTop: '50px' }}>
        <p className="text-error">Missing booking details. Please start again from the listing page.</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '50px', marginBottom: '40px' }}>
      <h1>Complete your payment</h1>
      <p style={{ color: '#4B5563' }}>
        {listingTitle || 'Rental item'} · {listingLocation?.city}, {listingLocation?.state}
      </p>

      <div className="row" style={{ marginTop: '24px' }}>
        <div className="col-md-7">
          <div className="card">
            <h3>Select payment method</h3>

            <div className="form-group" style={{ marginTop: '12px' }}>
              <label className="form-label">Payment method</label>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={method === 'COD' ? 'btn btn-secondary' : 'btn btn-outline'}
                  onClick={() => setMethod('COD')}
                >
                  Cash on Delivery (COD)
                </button>
                <button
                  type="button"
                  className={method === 'UPI' ? 'btn btn-secondary' : 'btn btn-outline'}
                  onClick={() => {
                    setMethod('UPI');
                    setCardStep('form');
                  }}
                >
                  UPI
                </button>
                <button
                  type="button"
                  className={method === 'CARD' ? 'btn btn-secondary' : 'btn btn-outline'}
                  onClick={() => {
                    setMethod('CARD');
                    setCardStep('form');
                  }}
                >
                  Credit / Debit Card
                </button>
              </div>
            </div>

            {method === 'COD' && (
              <div style={{ marginTop: '20px' }}>
                <p style={{ fontSize: '14px', color: '#4B5563' }}>
                  Your booking will be confirmed now. You will pay the total amount in cash at the time of pickup.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleCod}
                  disabled={processing}
                >
                  {processing ? 'Confirming...' : 'Confirm COD & Book'}
                </button>
              </div>
            )}

            {method === 'UPI' && (
              <form onSubmit={handleUpi} style={{ marginTop: '20px' }}>
                <div className="form-group">
                  <label className="form-label">Dummy UPI ID</label>
                  <input
                    className="form-input"
                    placeholder="example@upi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={processing}>
                  {processing ? 'Processing...' : 'Pay Now'}
                </button>
              </form>
            )}

            {method === 'CARD' && (
              <div style={{ marginTop: '20px' }}>
                {cardStep === 'form' && (
                  <form onSubmit={handleCardSubmit}>
                    <div className="form-group">
                      <label className="form-label">Card number</label>
                      <input
                        className="form-input"
                        placeholder="1111 2222 3333 4444"
                        value={card.number}
                        onChange={(e) => setCard((prev) => ({ ...prev, number: e.target.value }))}
                      />
                    </div>
                    <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                      <input
                        className="form-input"
                        placeholder="MM/YY"
                        value={card.expiry}
                        onChange={(e) => setCard((prev) => ({ ...prev, expiry: e.target.value }))}
                      />
                      <input
                        className="form-input"
                        placeholder="CVV"
                        value={card.cvv}
                        onChange={(e) => setCard((prev) => ({ ...prev, cvv: e.target.value }))}
                      />
                      <input
                        className="form-input"
                        placeholder="Name on card"
                        value={card.name}
                        onChange={(e) => setCard((prev) => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={processing}>
                      Continue to OTP
                    </button>
                  </form>
                )}

                {cardStep === 'otp' && (
                  <form onSubmit={handleOtpVerify}>
                    <div className="form-group">
                      <label className="form-label">Enter dummy OTP</label>
                      <input
                        className="form-input"
                        placeholder="123456"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={processing}>
                      {processing ? 'Verifying...' : 'Verify & Pay'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {error && <p className="text-error mt-2">{error}</p>}
          </div>
        </div>

        <div className="col-md-5">
          <div className="card">
            <h3>Payment summary</h3>
            <p>
              <strong>{listingTitle}</strong>
              <br />
              {listingLocation?.city}, {listingLocation?.state}
            </p>
            <p>
              Duration: {pricing.duration} day(s)
            </p>
            <p>Base price: {formatCurrency(pricing.basePrice)}</p>
            <p>Tax (18%): {formatCurrency(pricing.tax)}</p>
            <p>Service fee (5%): {formatCurrency(pricing.serviceFee)}</p>
            <p className="h5 mt-2">Total: {formatCurrency(pricing.totalAmount)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MockPayment;
