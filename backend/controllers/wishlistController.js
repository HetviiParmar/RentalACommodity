const User = require('../models/User');
const Listing = require('../models/Listing');

// @desc    Get current user's wishlist
// @route   GET /api/wishlist
// @access  Private
exports.getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'wishlist',
      populate: { path: 'seller', select: 'name contactInfo' },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      count: user.wishlist.length,
      data: user.wishlist,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Add listing to wishlist
// @route   POST /api/wishlist/:listingId
// @access  Private
exports.addToWishlist = async (req, res) => {
  try {
    const listingId = req.params.listingId;

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Ensure wishlist is an array
    if (!Array.isArray(user.wishlist)) {
      user.wishlist = [];
    }

    const exists = user.wishlist.some(
      (id) => id.toString() === listingId.toString()
    );

    if (!exists) {
      user.wishlist.push(listingId);
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: 'Added to wishlist',
      data: user.wishlist,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Remove listing from wishlist
// @route   DELETE /api/wishlist/:listingId
// @access  Private
exports.removeFromWishlist = async (req, res) => {
  try {
    const listingId = req.params.listingId;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!Array.isArray(user.wishlist)) {
      user.wishlist = [];
    }

    user.wishlist = user.wishlist.filter(
      (id) => id.toString() !== listingId.toString()
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Removed from wishlist',
      data: user.wishlist,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};
