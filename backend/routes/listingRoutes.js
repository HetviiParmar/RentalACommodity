const express = require('express');
const {
  getListings,
  getListing,
  createListing,
  updateListing,
  deleteListing,
  getMyListings,
  uploadListingImages,
} = require('../controllers/listingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router
  .route('/')
  .get(getListings)
  .post(protect, authorize('seller'), uploadListingImages, createListing);

router.get('/seller/my-listings', protect, authorize('seller'), getMyListings);

router
  .route('/:id')
  .get(getListing)
  .put(protect, authorize('seller'), uploadListingImages, updateListing)
  .delete(protect, authorize('seller'), deleteListing);

module.exports = router;
