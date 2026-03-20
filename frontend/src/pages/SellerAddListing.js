import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingService } from '../services/api';

const SellerAddListing = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: 'property',
    description: '',
    dailyPrice: '',
    weeklyPrice: '',
    monthlyPrice: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    latitude: '',
    longitude: '',
    // property specs
    bedrooms: '',
    bathrooms: '',
    area: '',
    furnished: false,
    // vehicle specs
    make: '',
    model: '',
    year: '',
    fuelType: '',
    transmission: '',
    seatingCapacity: '',
    amenities: '',
    rules: '',
    imageUrls: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [imagesFiles, setImagesFiles] = useState([]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleImagesChange = (e) => {
    setImagesFiles(e.target.files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // basic validation
    if (!form.title || !form.description || !form.dailyPrice || !form.address || !form.city || !form.state || !form.pincode) {
      setError('Please fill in all required fields marked with *');
      return;
    }

    const listingData = {
      category: form.category,
      title: form.title,
      description: form.description,
      price: {
        daily: Number(form.dailyPrice),
        weekly: form.weeklyPrice ? Number(form.weeklyPrice) : undefined,
        monthly: form.monthlyPrice ? Number(form.monthlyPrice) : undefined,
      },
      location: {
        address: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
      },
      // optional manual coordinates for map
      lat: form.latitude ? Number(form.latitude) : undefined,
      lng: form.longitude ? Number(form.longitude) : undefined,
      specifications: {
        // property fields
        bedrooms: form.category === 'property' && form.bedrooms ? Number(form.bedrooms) : undefined,
        bathrooms: form.category === 'property' && form.bathrooms ? Number(form.bathrooms) : undefined,
        area: form.category === 'property' && form.area ? Number(form.area) : undefined,
        furnished: form.category === 'property' ? form.furnished : undefined,
        // vehicle fields
        make: form.category !== 'property' ? form.make || undefined : undefined,
        model: form.category !== 'property' ? form.model || undefined : undefined,
        year: form.category !== 'property' && form.year ? Number(form.year) : undefined,
        fuelType: form.category !== 'property' ? form.fuelType || undefined : undefined,
        transmission: form.category !== 'property' ? form.transmission || undefined : undefined,
        seatingCapacity:
          form.category !== 'property' && form.seatingCapacity
            ? Number(form.seatingCapacity)
            : undefined,
      },
      amenities: form.amenities
        ? form.amenities.split(',').map((a) => a.trim()).filter(Boolean)
        : [],
      rules: form.rules
        ? form.rules.split('\n').map((r) => r.trim()).filter(Boolean)
        : [],
      images: form.imageUrls
        ? form.imageUrls.split(',').map((u) => u.trim()).filter(Boolean)
        : [],
    };

    try {
      setLoading(true);
      const created = await listingService.createListing(listingData, imagesFiles);
      setSuccess('Listing created successfully');
      // navigate to detail or dashboard after short delay
      setTimeout(() => {
        navigate(`/listings/${created._id}`);
      }, 800);
    } catch (err) {
      setError(err.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  const isProperty = form.category === 'property';

  return (
    <div className="container" style={{ marginTop: '50px', marginBottom: '40px' }}>
      <h1>Add New Item</h1>
      <p className="mb-2" style={{ color: '#4B5563' }}>
        Create a new listing for your property, car, or two-wheeler.
      </p>

      <form className="card" style={{ marginTop: '20px' }} onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Title *</label>
          <input
            className="form-input"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Cozy 2BHK in Andheri" 
          />
        </div>

        <div className="form-group">
          <label className="form-label">Category *</label>
          <select
            className="form-input"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="property">Property</option>
            <option value="car">Car</option>
            <option value="two-wheeler">Two-wheeler</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Description *</label>
          <textarea
            className="form-input"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your item, key features, and any important notes."
          />
        </div>

        {/* Pricing */}
        <div className="form-group">
          <label className="form-label">Pricing *</label>
          <div className="listings-price-range">
            <input
              type="number"
              className="form-input"
              name="dailyPrice"
              value={form.dailyPrice}
              onChange={handleChange}
              placeholder="Daily price (₹) *"
            />
            <span className="listings-price-separator" />
            <input
              type="number"
              className="form-input"
              name="weeklyPrice"
              value={form.weeklyPrice}
              onChange={handleChange}
              placeholder="Weekly price (₹)"
            />
            <span className="listings-price-separator" />
            <input
              type="number"
              className="form-input"
              name="monthlyPrice"
              value={form.monthlyPrice}
              onChange={handleChange}
              placeholder="Monthly price (₹)"
            />
          </div>
        </div>

        {/* Location */}
        <div className="form-group">
          <label className="form-label">Location *</label>
          <input
            className="form-input mb-1"
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Address *"
          />
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr', gap: '8px', marginTop: '8px' }}>
            <input
              className="form-input"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="City *"
            />
            <input
              className="form-input"
              name="state"
              value={form.state}
              onChange={handleChange}
              placeholder="State *"
            />
            <input
              className="form-input"
              name="pincode"
              value={form.pincode}
              onChange={handleChange}
              placeholder="Pincode *"
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' }}>
            <input
              type="number"
              step="any"
              className="form-input"
              name="latitude"
              value={form.latitude}
              onChange={handleChange}
              placeholder="Latitude (optional)"
            />
            <input
              type="number"
              step="any"
              className="form-input"
              name="longitude"
              value={form.longitude}
              onChange={handleChange}
              placeholder="Longitude (optional)"
            />
          </div>
          <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '4px' }}>
            If you know the exact coordinates, adding latitude and longitude will place this listing precisely on the map.
          </p>
        </div>

        {/* Property specs */}
        {isProperty && (
          <div className="form-group">
            <label className="form-label">Property details</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
              <input
                type="number"
                className="form-input"
                name="bedrooms"
                value={form.bedrooms}
                onChange={handleChange}
                placeholder="Bedrooms"
              />
              <input
                type="number"
                className="form-input"
                name="bathrooms"
                value={form.bathrooms}
                onChange={handleChange}
                placeholder="Bathrooms"
              />
              <input
                type="number"
                className="form-input"
                name="area"
                value={form.area}
                onChange={handleChange}
                placeholder="Area (sq ft)"
              />
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', marginTop: '8px', fontSize: '14px' }}>
              <input
                type="checkbox"
                name="furnished"
                checked={form.furnished}
                onChange={handleChange}
                style={{ marginRight: '6px' }}
              />
              Furnished
            </label>
          </div>
        )}

        {/* Vehicle specs */}
        {!isProperty && (
          <div className="form-group">
            <label className="form-label">Vehicle details</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
              <input
                className="form-input"
                name="make"
                value={form.make}
                onChange={handleChange}
                placeholder="Make (e.g. Honda)"
              />
              <input
                className="form-input"
                name="model"
                value={form.model}
                onChange={handleChange}
                placeholder="Model"
              />
              <input
                type="number"
                className="form-input"
                name="year"
                value={form.year}
                onChange={handleChange}
                placeholder="Year"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px', marginTop: '8px' }}>
              <input
                className="form-input"
                name="fuelType"
                value={form.fuelType}
                onChange={handleChange}
                placeholder="Fuel type"
              />
              <input
                className="form-input"
                name="transmission"
                value={form.transmission}
                onChange={handleChange}
                placeholder="Transmission"
              />
              <input
                type="number"
                className="form-input"
                name="seatingCapacity"
                value={form.seatingCapacity}
                onChange={handleChange}
                placeholder="Seats"
              />
            </div>
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Amenities (comma-separated)</label>
          <input
            className="form-input"
            name="amenities"
            value={form.amenities}
            onChange={handleChange}
            placeholder="WiFi, Parking, AC, ..."
          />
        </div>

        <div className="form-group">
          <label className="form-label">Rules (one per line)</label>
          <textarea
            className="form-input"
            name="rules"
            rows={3}
            value={form.rules}
            onChange={handleChange}
            placeholder={"No smoking\nNo pets"}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Upload images</label>
          <input
            type="file"
            className="form-input"
            accept="image/*"
            multiple
            onChange={handleImagesChange}
          />
          <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '4px' }}>
            You can select up to 6 images. First image will be used as the cover.
          </p>
        </div>

        {error && <p className="text-error mb-2">{error}</p>}
        {success && <p className="text-success mb-2">{success}</p>}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create listing'}
        </button>
      </form>
    </div>
  );
};

export default SellerAddListing;
