const express = require('express');
const { getCustomerDashboard, getSellerDashboard } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/customer', protect, getCustomerDashboard);
router.get('/seller', protect, authorize('seller'), getSellerDashboard);

module.exports = router;
