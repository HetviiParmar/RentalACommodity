import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import './App.css';

// Pages (to be created)
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Listings from './pages/Listings';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ListingDetail from './pages/ListingDetail';
import CustomerDashboard from './pages/CustomerDashboard';
import SellerDashboard from './pages/SellerDashboard';
import SellerAddListing from './pages/SellerAddListing';
import SellerEditListing from './pages/SellerEditListing';
import WishlistPage from './pages/WishlistPage';
import Payment from './pages/Payment';
import MockPayment from './pages/MockPayment';
import BookingConfirmation from './pages/BookingConfirmation';

// Components
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/listings" element={<Listings />} />
            <Route path="/listings/:id" element={<ListingDetail />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <PrivateRoute>
                <CustomerDashboard />
              </PrivateRoute>
            } />
            <Route path="/wishlist" element={
              <PrivateRoute>
                <WishlistPage />
              </PrivateRoute>
            } />
          <Route path="/seller/dashboard" element={
              <PrivateRoute sellerOnly>
                <SellerDashboard />
              </PrivateRoute>
            } />
            <Route path="/seller/listings/new" element={
              <PrivateRoute sellerOnly>
                <SellerAddListing />
              </PrivateRoute>
            } />
            <Route path="/seller/listings/:id/edit" element={
              <PrivateRoute sellerOnly>
                <SellerEditListing />
              </PrivateRoute>
            } />
            <Route path="/payment/:listingId" element={
              <PrivateRoute>
                <Payment />
              </PrivateRoute>
            } />
            <Route path="/mock-payment" element={
              <PrivateRoute>
                <MockPayment />
              </PrivateRoute>
            } />
            <Route path="/booking-confirmation/:bookingId" element={
              <PrivateRoute>
                <BookingConfirmation />
              </PrivateRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
