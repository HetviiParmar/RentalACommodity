const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: ['property', 'car', 'two-wheeler'],
      required: [true, 'Please specify a category'],
    },
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      trim: true,
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      maxlength: [1000, 'Description cannot be more than 1000 characters'],
    },
    price: {
      daily: {
        type: Number,
        required: [true, 'Please provide daily rental price'],
        min: [0, 'Price cannot be negative'],
      },
      weekly: {
        type: Number,
        min: [0, 'Price cannot be negative'],
      },
      monthly: {
        type: Number,
        min: [0, 'Price cannot be negative'],
      },
    },
    location: {
      address: {
        type: String,
        required: [true, 'Please provide an address'],
      },
      city: {
        type: String,
        required: [true, 'Please provide a city'],
      },
      state: {
        type: String,
        required: [true, 'Please provide a state'],
      },
      pincode: {
        type: String,
        required: [true, 'Please provide a pincode'],
      },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    images: [
      {
        type: String,
        required: true,
      },
    ],
    availability: {
      status: {
        type: String,
        enum: ['available', 'booked', 'unavailable'],
        default: 'available',
      },
      startDate: {
        type: Date,
      },
      endDate: {
        type: Date,
      },
      blockedDates: [
        {
          startDate: Date,
          endDate: Date,
        },
      ],
    },
    specifications: {
      // For properties
      bedrooms: Number,
      bathrooms: Number,
      area: Number,
      furnished: Boolean,
      
      // For vehicles (cars & two-wheelers)
      make: String,
      model: String,
      year: Number,
      fuelType: String,
      transmission: String,
      seatingCapacity: Number,
      mileage: Number,
    },
    amenities: [String],
    rules: [String],
    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for search optimization
listingSchema.index({ category: 1, 'location.city': 1, 'price.daily': 1 });
listingSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Listing', listingSchema);
