const Review = require('../models/Review');
const Listing = require('../models/Listing');

// @desc    Create a review for a listing
// @route   POST /api/reviews
// @access  Private (Customer)
exports.createReview = async (req, res) => {
  try {
    const { listingId, bookingId, rating, comment } = req.body;

    if (!listingId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Listing ID and rating are required',
      });
    }

    const listing = await Listing.findById(listingId).populate('seller');
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found',
      });
    }

    // Optional: prevent multiple reviews for same booking by same customer
    if (bookingId) {
      const existing = await Review.findOne({
        listing: listingId,
        customer: req.user.id,
        booking: bookingId,
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'You have already reviewed this booking',
        });
      }
    }

    const review = await Review.create({
      listing: listingId,
      booking: bookingId || undefined,
      customer: req.user.id,
      seller: listing.seller._id,
      rating,
      comment,
    });

    // Update listing rating summary
    const currentCount = listing.rating?.count || 0;
    const currentAvg = listing.rating?.average || 0;
    const newCount = currentCount + 1;
    const newAvg = (currentAvg * currentCount + rating) / newCount;

    listing.rating.average = newAvg;
    listing.rating.count = newCount;
    await listing.save();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get reviews written by current customer
// @route   GET /api/reviews/my-reviews
// @access  Private
exports.getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ customer: req.user.id })
      .populate('listing', 'title category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get reviews for current seller's listings
// @route   GET /api/reviews/seller-reviews
// @access  Private (Seller only)
exports.getSellerReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ seller: req.user.id })
      .populate('listing', 'title')
      .populate('customer', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get public reviews for a listing
// @route   GET /api/reviews/listing/:listingId
// @access  Public
exports.getListingReviews = async (req, res) => {
  try {
    const { listingId } = req.params;

    const reviews = await Review.find({ listing: listingId })
      .populate('customer', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Seller reply to a review
// @route   PUT /api/reviews/:id/reply
// @access  Private (Seller only)
exports.replyToReview = async (req, res) => {
  try {
    const { reply } = req.body;

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    if (review.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reply to this review',
      });
    }

    review.sellerReply = reply;
    await review.save();

    res.status(200).json({
      success: true,
      message: 'Reply added successfully',
      data: review,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};
