const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    paymentGateway: {
      type: String,
      enum: ['stripe', 'razorpay', 'dummy'],
      required: true,
    },
    paymentId: {
      type: String,
      required: true,
      unique: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    transactionDetails: {
      orderId: String,
      receiptId: String,
      paymentMethod: String,
      cardLast4: String,
      paymentIntentId: String,
      signature: String,
    },
    refund: {
      refundId: String,
      refundAmount: Number,
      refundDate: Date,
      refundReason: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Payment', paymentSchema);
