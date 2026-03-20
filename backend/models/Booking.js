const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      required: true,
    },
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rentalPeriod: {
      startDate: {
        type: Date,
        required: [true, 'Please provide a start date'],
      },
      endDate: {
        type: Date,
        required: [true, 'Please provide an end date'],
      },
      duration: {
        type: Number,
        required: true, // in days
      },
    },
    pricing: {
      basePrice: {
        type: Number,
        required: true,
      },
      tax: {
        type: Number,
        default: 0,
      },
      serviceFee: {
        type: Number,
        default: 0,
      },
      totalAmount: {
        type: Number,
        required: true,
      },
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    bookingStatus: {
      type: String,
      enum: ['confirmed', 'ongoing', 'completed', 'cancelled'],
      default: 'confirmed',
    },
    customerDetails: {
      name: String,
      email: String,
      phone: String,
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot be more than 500 characters'],
    },
    invoicePath: {
      type: String,
    },
    cancellationReason: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Generate unique booking ID before validation so required validator passes
bookingSchema.pre('validate', function (next) {
  if (!this.bookingId) {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 7).toUpperCase();
    this.bookingId = `BK-${timestamp}-${randomStr}`;
  }
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
