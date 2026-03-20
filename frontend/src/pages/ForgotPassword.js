import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      const resetToken = await authService.forgotPassword(email);
      setMessage('Account found! Redirecting to reset your password...');
      setTimeout(() => {
        navigate(`/reset-password/${resetToken}`);
      }, 1500);
    } catch (e) {
      setError(e.message || 'Failed to find account. Please check your email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '500px', marginTop: '100px' }}>
      <div className="card">
        <h1 className="text-center mb-3">Forgot Password</h1>
        <p style={{ color: '#4B5563', fontSize: '14px' }}>
          Enter your registered email address to reset your password.
        </p>

        {message && (
          <div
            style={{
              padding: '12px',
              background: '#ECFDF5',
              color: '#047857',
              borderRadius: '8px',
              marginBottom: '20px',
            }}
          >
            {message}
          </div>
        )}

        {error && (
          <div
            style={{
              padding: '12px',
              background: '#FEE2E2',
              color: '#EF4444',
              borderRadius: '8px',
              marginBottom: '20px',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Sending link...' : 'Send reset link'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
