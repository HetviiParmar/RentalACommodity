const express = require('express');
const {
  createReview,
  getMyReviews,
  getSellerReviews,
  getListingReviews,
  replyToReview,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, createReview);
router.get('/my-reviews', protect, getMyReviews);
router.get('/seller-reviews', protect, authorize('seller'), getSellerReviews);
router.get('/listing/:listingId', getListingReviews);
router.put('/:id/reply', protect, authorize('seller'), replyToReview);

module.exports = router;
