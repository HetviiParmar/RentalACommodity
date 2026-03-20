const Listing = require('../models/Listing');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { geocodeListingLocation } = require('../utils/geocode');

// Multer storage for listing images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image uploads are allowed'), false);
  }
};

const upload = multer({ storage, fileFilter });

// Export middleware for routes
exports.uploadListingImages = upload.array('images', 6);

// @desc    Get all listings with filters
// @route   GET /api/listings
// @access  Public
exports.getListings = async (req, res) => {
  try {
    const {
      category,
      city,
      minPrice,
      maxPrice,
      search,
      page = 1,
      limit = 12,
      sortBy = 'createdAt',
    } = req.query;

    const query = { isActive: true };

    // Apply filters
    if (category) query.category = category;
    if (city) query['location.city'] = new RegExp(city, 'i');
    if (minPrice || maxPrice) {
      query['price.daily'] = {};
      if (minPrice) query['price.daily'].$gte = parseFloat(minPrice);
      if (maxPrice) query['price.daily'].$lte = parseFloat(maxPrice);
    }
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const listings = await Listing.find(query)
      .populate('seller', 'name email contactInfo')
      .sort(sortBy === 'price_asc' ? { 'price.daily': 1 } : { [sortBy]: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Listing.countDocuments(query);

    res.status(200).json({
      success: true,
      count: listings.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: listings,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get single listing
// @route   GET /api/listings/:id
// @access  Public
exports.getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate(
      'seller',
      'name email contactInfo'
    );

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found',
      });
    }

    // Increment view count
    listing.viewCount += 1;
    await listing.save();

    res.status(200).json({
      success: true,
      data: listing,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Create new listing
// @route   POST /api/listings
// @access  Private (Seller only)
exports.createListing = async (req, res) => {
  try {
    // Collect uploaded image paths
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map((f) => `/uploads/${f.filename}`);
    }

    const body = req.body;

    // If coming from multipart/form-data, numbers/booleans are strings - normalize
    const parseNumber = (val) => (val === undefined || val === '' ? undefined : Number(val));
    const parseBool = (val) => {
      if (val === undefined) return undefined;
      if (typeof val === 'boolean') return val;
      return val === 'true' || val === '1';
    };

    const price = body.price
      ? body.price
      : {
          daily: parseNumber(
            body['price[daily]'] || body.dailyPrice || body.daily
          ),
          weekly: parseNumber(
            body['price[weekly]'] || body.weeklyPrice || body.weekly
          ),
          monthly: parseNumber(
            body['price[monthly]'] || body.monthlyPrice || body.monthly
          ),
        };

    const location = body.location
      ? body.location
      : {
          address: body['location[address]'] || body.address,
          city: body['location[city]'] || body.city,
          state: body['location[state]'] || body.state,
          pincode: body['location[pincode]'] || body.pincode,
        };

    // Manual coordinates (e.g. from seller form) take priority if provided
    const rawLat = body.lat ?? body.latitude;
    const rawLng = body.lng ?? body.longitude;
    if (rawLat !== undefined && rawLat !== '' && rawLng !== undefined && rawLng !== '') {
      const latNum = parseFloat(rawLat);
      const lngNum = parseFloat(rawLng);
      if (!Number.isNaN(latNum) && !Number.isNaN(lngNum)) {
        location.coordinates = { lat: latNum, lng: lngNum };
      }
    }

    // If no manual coords, try geocoding from address (best-effort)
    if (!location.coordinates || location.coordinates.lat == null || location.coordinates.lng == null) {
      const coords = await geocodeListingLocation(location);
      if (coords) {
        location.coordinates = coords;
      }
    }

    const specifications = body.specifications || {
      bedrooms: parseNumber(body.bedrooms),
      bathrooms: parseNumber(body.bathrooms),
      area: parseNumber(body.area),
      furnished: parseBool(body.furnished),
      make: body.make,
      model: body.model,
      year: parseNumber(body.year),
      fuelType: body.fuelType,
      transmission: body.transmission,
      seatingCapacity: parseNumber(body.seatingCapacity),
    };

    const amenities = Array.isArray(body.amenities)
      ? body.amenities
      : body.amenities
      ? String(body.amenities)
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean)
      : [];

    const rules = Array.isArray(body.rules)
      ? body.rules
      : body.rules
      ? String(body.rules)
          .split('\n')
          .map((r) => r.trim())
          .filter(Boolean)
      : [];

    // Add seller ID from authenticated user
    const payload = {
      seller: req.user.id,
      category: body.category,
      title: body.title,
      description: body.description,
      price,
      location,
      specifications,
      amenities,
      rules,
      images,
    };

    const listing = await Listing.create(payload);

    res.status(201).json({
      success: true,
      message: 'Listing created successfully',
      data: listing,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Update listing
// @route   PUT /api/listings/:id
// @access  Private (Seller only - own listings)
exports.updateListing = async (req, res) => {
  try {
    let listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found',
      });
    }

    // Check ownership
    if (listing.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this listing',
      });
    }

    // Start from existing images
    let images = listing.images || [];

    const body = req.body;
    const parseNumber = (val) => (val === undefined || val === '' ? undefined : Number(val));
    const parseBool = (val) => {
      if (val === undefined) return undefined;
      if (typeof val === 'boolean') return val;
      return val === 'true' || val === '1';
    };

    // Remove selected images if requested
    if (body.removeImages) {
      const toRemove = Array.isArray(body.removeImages)
        ? body.removeImages
        : String(body.removeImages)
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean);

      if (toRemove.length) {
        images = images.filter((img) => !toRemove.includes(img));
        // attempt to delete files from disk (best-effort)
        toRemove.forEach((imgPath) => {
          if (typeof imgPath !== 'string') return;
          const relative = imgPath.startsWith('/') ? imgPath.slice(1) : imgPath;
          const fullPath = path.join(__dirname, '..', relative);
          fs.unlink(fullPath, () => {});
        });
      }
    }

    // Handle new images if uploaded
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((f) => `/uploads/${f.filename}`);
      images = [...images, ...newImages];
    }

    const updates = { ...body };

    if (body.dailyPrice || body.weeklyPrice || body.monthlyPrice) {
      updates.price = {
        daily: parseNumber(body.dailyPrice ?? listing.price?.daily),
        weekly: parseNumber(body.weeklyPrice ?? listing.price?.weekly),
        monthly: parseNumber(body.monthlyPrice ?? listing.price?.monthly),
      };
    }

    if (body.address || body.city || body.state || body.pincode) {
      updates.location = {
        address: body.address ?? listing.location?.address,
        city: body.city ?? listing.location?.city,
        state: body.state ?? listing.location?.state,
        pincode: body.pincode ?? listing.location?.pincode,
      };
    }

    // Start from either updated or existing location
    let targetLocation = updates.location || listing.location;

    // Manual coordinates on update
    const rawLat = body.lat ?? body.latitude;
    const rawLng = body.lng ?? body.longitude;
    if (
      targetLocation &&
      rawLat !== undefined && rawLat !== '' &&
      rawLng !== undefined && rawLng !== ''
    ) {
      const latNum = parseFloat(rawLat);
      const lngNum = parseFloat(rawLng);
      if (!Number.isNaN(latNum) && !Number.isNaN(lngNum)) {
        targetLocation = {
          ...targetLocation,
          coordinates: { lat: latNum, lng: lngNum },
        };
        updates.location = targetLocation;
      }
    }

    // If still no coordinates, (re)geocode from address
    if (
      targetLocation &&
      (!targetLocation.coordinates ||
        targetLocation.coordinates.lat == null ||
        targetLocation.coordinates.lng == null)
    ) {
      const coords = await geocodeListingLocation(targetLocation);
      if (coords) {
        targetLocation = { ...targetLocation, coordinates: coords };
        updates.location = targetLocation;
      }
    }

    if (
      body.bedrooms ||
      body.bathrooms ||
      body.area ||
      body.furnished !== undefined ||
      body.make ||
      body.model ||
      body.year ||
      body.fuelType ||
      body.transmission ||
      body.seatingCapacity
    ) {
      updates.specifications = {
        ...listing.specifications,
        bedrooms: parseNumber(body.bedrooms ?? listing.specifications?.bedrooms),
        bathrooms: parseNumber(body.bathrooms ?? listing.specifications?.bathrooms),
        area: parseNumber(body.area ?? listing.specifications?.area),
        furnished: parseBool(
          body.furnished ?? listing.specifications?.furnished
        ),
        make: body.make ?? listing.specifications?.make,
        model: body.model ?? listing.specifications?.model,
        year: parseNumber(body.year ?? listing.specifications?.year),
        fuelType: body.fuelType ?? listing.specifications?.fuelType,
        transmission: body.transmission ?? listing.specifications?.transmission,
        seatingCapacity: parseNumber(
          body.seatingCapacity ?? listing.specifications?.seatingCapacity
        ),
      };
    }

    if (body.amenities) {
      updates.amenities = Array.isArray(body.amenities)
        ? body.amenities
        : String(body.amenities)
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean);
    }

    if (body.rules) {
      updates.rules = Array.isArray(body.rules)
        ? body.rules
        : String(body.rules)
            .split('\n')
            .map((r) => r.trim())
            .filter(Boolean);
    }

    // Always persist images if there were removals or additions
    if (body.removeImages || (req.files && req.files.length > 0)) {
      updates.images = images;
    }

    listing = await Listing.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Listing updated successfully',
      data: listing,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Delete listing
// @route   DELETE /api/listings/:id
// @access  Private (Seller only - own listings)
exports.deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found',
      });
    }

    // Check ownership
    if (listing.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this listing',
      });
    }

    await listing.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Listing deleted successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get seller's listings
// @route   GET /api/listings/seller/my-listings
// @access  Private (Seller only)
exports.getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ seller: req.user.id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: listings.length,
      data: listings,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};
