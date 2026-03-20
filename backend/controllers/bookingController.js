const Booking = require('../models/Booking');
const Listing = require('../models/Listing');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { generateInvoice } = require('../utils/pdfGenerator');
const {
  sendBookingConfirmation,
  sendSellerNotification,
} = require('../utils/emailService');

// @desc    Calculate pricing and create dummy payment intent
// @route   POST /api/bookings/create-payment-intent
// @access  Private
exports.createPaymentIntent = async (req, res) => {
  try {
    const { listingId, startDate, endDate } = req.body;

    // Get listing
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found',
      });
    }

    // Calculate rental duration
    const start = new Date(startDate);
    const end = new Date(endDate);
    const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    if (duration < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid rental duration',
      });
    }

    // Calculate pricing
    const basePrice = listing.price.daily * duration;
    const tax = basePrice * 0.18; // 18% GST
    const serviceFee = basePrice * 0.05; // 5% service fee
    const totalAmount = basePrice + tax + serviceFee;

    // Create a dummy payment intent id (no real gateway call)
    const paymentIntentId = `dummy_pi_${Date.now().toString(36)}_${Math.random()
      .toString(36)
      .substring(2, 8)}`;

    res.status(200).json({
      success: true,
      pricing: {
        basePrice,
        tax,
        serviceFee,
        totalAmount,
        duration,
      },
      paymentIntentId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Confirm booking after dummy payment
// @route   POST /api/bookings/confirm
// @access  Private
exports.confirmBooking = async (req, res) => {
  try {
    const {
      paymentIntentId,
      listingId,
      startDate,
      endDate,
      customerDetails,
      paymentMethod,
      paymentStatus,
    } = req.body;

    const method = (paymentMethod || 'CARD').toUpperCase();

    // Determine booking/payment statuses based on method
    const isCod = method === 'COD';
    const bookingPaymentStatus = isCod ? 'pending' : 'paid';
    const paymentRecordStatus = isCod ? 'pending' : 'completed';

    // Get listing and seller
    const listing = await Listing.findById(listingId).populate('seller');
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found',
      });
    }

    // Calculate duration and pricing
    const start = new Date(startDate);
    const end = new Date(endDate);
    const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const basePrice = listing.price.daily * duration;
    const tax = basePrice * 0.18;
    const serviceFee = basePrice * 0.05;
    const totalAmount = basePrice + tax + serviceFee;

    // Create booking
    const booking = await Booking.create({
      listing: listingId,
      customer: req.user.id,
      seller: listing.seller._id,
      rentalPeriod: {
        startDate,
        endDate,
        duration,
      },
      pricing: {
        basePrice,
        tax,
        serviceFee,
        totalAmount,
      },
      paymentStatus: bookingPaymentStatus,
      bookingStatus: 'confirmed',
      customerDetails,
    });

    // Create dummy payment record
    const effectivePaymentId =
      paymentIntentId || `dummy_tx_${Date.now().toString(36)}_${Math.random()
        .toString(36)
        .substring(2, 8)}`;

    await Payment.create({
      booking: booking._id,
      customer: req.user.id,
      paymentGateway: 'dummy',
      paymentId: effectivePaymentId,
      amount: totalAmount,
      currency: 'INR',
      status: paymentRecordStatus,
      transactionDetails: {
        paymentIntentId: effectivePaymentId,
        paymentMethod: method,
      },
    });

    // Update listing availability
    listing.availability.blockedDates.push({
      startDate,
      endDate,
    });
    await listing.save();

    // Get customer details
    const customer = await User.findById(req.user.id);
    const seller = listing.seller;

    // Generate invoice PDF
    const invoicePath = await generateInvoice(
      booking,
      customer,
      listing,
      seller
    );
    booking.invoicePath = invoicePath;
    await booking.save();

    // Send emails (asynchronously)
    sendBookingConfirmation(booking, customer, listing).catch((err) =>
      console.error('Booking confirmation email failed:', err)
    );
    sendSellerNotification(booking, seller, customer, listing).catch((err) =>
      console.error('Seller notification email failed:', err)
    );

    res.status(201).json({
      success: true,
      message: 'Booking confirmed successfully',
      data: booking,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get user's bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user.id })
      .populate('listing')
      .populate('seller', 'name email contactInfo')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get seller's bookings
// @route   GET /api/bookings/seller-bookings
// @access  Private (Seller only)
exports.getSellerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ seller: req.user.id })
      .populate('listing')
      .populate('customer', 'name email contactInfo')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('listing')
      .populate('seller', 'name email contactInfo')
      .populate('customer', 'name email contactInfo');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check if user is customer or seller
    if (
      booking.customer._id.toString() !== req.user.id &&
      booking.seller._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking',
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check if user is customer
    if (booking.customer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking',
      });
    }

    // Check if booking can be cancelled
    if (booking.bookingStatus === 'completed' || booking.bookingStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel this booking',
      });
    }

    booking.bookingStatus = 'cancelled';
    booking.cancellationReason = req.body.reason;
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};
