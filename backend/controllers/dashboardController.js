const Booking = require('../models/Booking');
const Listing = require('../models/Listing');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const User = require('../models/User');

// @desc    Get customer (buyer) dashboard data
// @route   GET /api/dashboard/customer
// @access  Private
exports.getCustomerDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();

    const [bookings, payments, user, reviews] = await Promise.all([
      Booking.find({ customer: userId })
        .populate('listing')
        .sort({ createdAt: -1 }),
      Payment.find({ customer: userId })
        .populate({ path: 'booking', populate: { path: 'listing' } })
        .sort({ createdAt: -1 }),
      User.findById(userId).populate('wishlist'),
      Review.find({ customer: userId })
        .populate('listing')
        .sort({ createdAt: -1 }),
    ]);

    const activeBookings = bookings.filter(
      (b) =>
        ['confirmed', 'ongoing'].includes(b.bookingStatus) &&
        new Date(b.rentalPeriod.endDate) >= now
    ).length;

    const upcomingCheckins = bookings.filter(
      (b) =>
        ['confirmed', 'ongoing'].includes(b.bookingStatus) &&
        new Date(b.rentalPeriod.startDate) >= now
    ).length;

    const totalSpent = payments
      .filter((p) => p.status === 'completed')
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    const overview = {
      activeBookings,
      upcomingCheckins,
      totalSpent,
      wishlistCount: user?.wishlist ? user.wishlist.length : 0,
    };

    const bookingsDto = bookings.map((b) => ({
      id: b._id,
      bookingId: b.bookingId,
      itemName: b.listing?.title,
      category: b.listing?.category,
      startDate: b.rentalPeriod.startDate,
      endDate: b.rentalPeriod.endDate,
      status: b.bookingStatus,
      totalAmount: b.pricing?.totalAmount,
      invoicePath: b.invoicePath,
    }));

    const paymentsDto = payments.map((p) => ({
      id: p._id,
      date: p.createdAt,
      amount: p.amount,
      status: p.status,
      bookingId: p.booking?._id,
      bookingRef: p.booking?.bookingId,
      itemName: p.booking?.listing?.title,
    }));

    const reviewsDto = reviews.map((r) => ({
      id: r._id,
      itemName: r.listing?.title,
      rating: r.rating,
      comment: r.comment,
      sellerReply: r.sellerReply,
      createdAt: r.createdAt,
    }));

    const profile = user
      ? {
          name: user.name,
          email: user.email,
          role: user.role,
          contactInfo: user.contactInfo,
          idVerificationStatus: user.isVerified ? 'Verified' : 'Not verified',
        }
      : null;

    res.status(200).json({
      success: true,
      data: {
        overview,
        bookings: bookingsDto,
        payments: paymentsDto,
        reviews: reviewsDto,
        profile,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get seller (host) dashboard data
// @route   GET /api/dashboard/seller
// @access  Private (Seller only)
exports.getSellerDashboard = async (req, res) => {
  try {
    const sellerId = req.user.id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const [listings, bookings, paymentsRaw, reviews] = await Promise.all([
      Listing.find({ seller: sellerId }),
      Booking.find({ seller: sellerId })
        .populate('listing')
        .populate('customer', 'name email contactInfo')
        .sort({ createdAt: -1 }),
      Payment.find({ status: 'completed' }).populate({
        path: 'booking',
        match: { seller: sellerId },
      }),
      Review.find({ seller: sellerId })
        .populate('listing', 'title')
        .populate('customer', 'name')
        .sort({ createdAt: -1 }),
    ]);

    // Filter out payments that are not for this seller (due to match)
    const payments = paymentsRaw.filter((p) => p.booking);

    const monthlyEarnings = payments
      .filter((p) => p.createdAt >= startOfMonth && p.createdAt <= endOfMonth)
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    const activeRentals = bookings.filter(
      (b) =>
        ['confirmed', 'ongoing'].includes(b.bookingStatus) &&
        new Date(b.rentalPeriod.endDate) >= now
    ).length;

    const pendingRequests = bookings.filter(
      (b) =>
        b.bookingStatus === 'confirmed' &&
        new Date(b.rentalPeriod.startDate) >= now
    ).length;

    const overview = {
      totalListings: listings.length,
      activeRentals,
      monthlyEarnings,
      pendingRequests,
    };

    const listingsDto = listings.map((l) => ({
      id: l._id,
      title: l.title,
      category: l.category,
      pricePerDay: l.price?.daily,
      isActive: l.isActive,
    }));

    const bookingRequests = bookings.map((b) => ({
      id: b._id,
      buyerName: b.customer?.name || b.customerDetails?.name,
      itemName: b.listing?.title,
      startDate: b.rentalPeriod.startDate,
      endDate: b.rentalPeriod.endDate,
      totalPrice: b.pricing?.totalAmount,
      status: b.bookingStatus,
    }));

    const transactions = payments.map((p) => ({
      id: p._id,
      date: p.createdAt,
      amount: p.amount,
      type: 'Payout',
      status: p.status,
    }));

    const reviewsDto = reviews.map((r) => ({
      id: r._id,
      itemName: r.listing?.title,
      buyerName: r.customer?.name,
      rating: r.rating,
      comment: r.comment,
      sellerReply: r.sellerReply,
      createdAt: r.createdAt,
    }));

    res.status(200).json({
      success: true,
      data: {
        overview,
        listings: listingsDto,
        bookingRequests,
        transactions,
        reviews: reviewsDto,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};
