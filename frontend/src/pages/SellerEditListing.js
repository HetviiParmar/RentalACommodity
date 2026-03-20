import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { listingService } from '../services/api';

const SellerEditListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [imagesFiles, setImagesFiles] = useState([]);

  useEffect(() => {
    const loadListing = async () => {
      try {
        setLoading(true);
        const data = await listingService.getListing(id);
        const l = data;
        setForm({
          existingImages: l.images || [],
          imagesToRemove: [],
          title: l.title || '',
          category: l.category || 'property',
          description: l.description || '',
          dailyPrice: l.price?.daily ?? '',
          weeklyPrice: l.price?.weekly ?? '',
          monthlyPrice: l.price?.monthly ?? '',
          address: l.location?.address || '',
          city: l.location?.city || '',
          state: l.location?.state || '',
          pincode: l.location?.pincode || '',
          latitude: l.location?.coordinates?.lat ?? '',
          longitude: l.location?.coordinates?.lng ?? '',
          bedrooms: l.specifications?.bedrooms ?? '',
          bathrooms: l.specifications?.bathrooms ?? '',
          area: l.specifications?.area ?? '',
          furnished: !!l.specifications?.furnished,
          make: l.specifications?.make || '',
          model: l.specifications?.model || '',
          year: l.specifications?.year ?? '',
          fuelType: l.specifications?.fuelType || '',
          transmission: l.specifications?.transmission || '',
          seatingCapacity: l.specifications?.seatingCapacity ?? '',
          amenities: (l.amenities || []).join(', '),
          rules: (l.rules || []).join('\n'),
        });
      } catch (err) {
        setError(err.message || 'Failed to load listing');
      } finally {
        setLoading(false);
      }
    };

    loadListing();
  }, [id]);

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

    if (!form.title || !form.description || !form.address || !form.city || !form.state || !form.pincode) {
      setError('Please fill in all required fields marked with *');
      return;
    }

    const listingData = {
      category: form.category,
      title: form.title,
      description: form.description,
      dailyPrice: form.dailyPrice,
      weeklyPrice: form.weeklyPrice,
      monthlyPrice: form.monthlyPrice,
      address: form.address,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      lat: form.latitude,
      lng: form.longitude,
      bedrooms: form.bedrooms,
      bathrooms: form.bathrooms,
      area: form.area,
      furnished: form.furnished,
      make: form.make,
      model: form.model,
      year: form.year,
      fuelType: form.fuelType,
      transmission: form.transmission,
      seatingCapacity: form.seatingCapacity,
      amenities: form.amenities,
      rules: form.rules,
      removeImages: form.imagesToRemove?.join(','),
    };

    try {
      setSaving(true);
      const updated = await listingService.updateListing(id, listingData, imagesFiles);
      setSuccess('Listing updated successfully');
      setTimeout(() => {
        navigate(`/listings/${updated._id}`);
      }, 800);
    } catch (err) {
      setError(err.message || 'Failed to update listing');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="container" style={{ marginTop: '50px' }}>
        <div className="spinner" />
      </div>
    );
  }

  const isProperty = form.category === 'property';

  return (
    <div className="container" style={{ marginTop: '50px', marginBottom: '40px' }}>
      <h1>Edit Listing</h1>
      <p className="mb-2" style={{ color: '#4B5563' }}>
        Update details for your existing item.
      </p>

      <form className="card" style={{ marginTop: '20px' }} onSubmit={handleSubmit}>
        {/* Reuse same fields as add form, but bound to existing values */}
        <div className="form-group">
          <label className="form-label">Title *</label>
          <input
            className="form-input"
            name="title"
            value={form.title}
            onChange={handleChange}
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
          />
        </div>

        {/* Pricing */}
        <div className="form-group">
          <label className="form-label">Pricing</label>
          <div className="listings-price-range">
            <input
              type="number"
              className="form-input"
              name="dailyPrice"
              value={form.dailyPrice}
              onChange={handleChange}
              placeholder="Daily price (₹)"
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
          />
        </div>

        <div className="form-group">
          <label className="form-label">Existing images (uncheck to remove)</label>
          {form.existingImages && form.existingImages.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {form.existingImages.map((img) => (
                <label
                  key={img}
                  style={{ display: 'flex', flexDirection: 'column', width: '120px', fontSize: '12px' }}
                >
                  <img
                    src={img}
                    alt="listing"
                    style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '6px', marginBottom: '4px' }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <input
                      type="checkbox"
                      checked={!form.imagesToRemove?.includes(img)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setForm((prev) => {
                          const current = prev.imagesToRemove || [];
                          if (!checked) {
                            // mark for removal
                            return { ...prev, imagesToRemove: [...current, img] };
                          }
                          // unmark removal
                          return {
                            ...prev,
                            imagesToRemove: current.filter((x) => x !== img),
                          };
                        });
                      }}
                    />
                    <span>Keep</span>
                  </div>
                </label>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '12px', color: '#6B7280' }}>No images found.</p>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Upload additional images</label>
          <input
            type="file"
            className="form-input"
            accept="image/*"
            multiple
            onChange={handleImagesChange}
          />
          <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '4px' }}>
            New images will be added to remaining ones. First image is used as the cover.
          </p>
        </div>

        {error && <p className="text-error mb-2">{error}</p>}
        {success && <p className="text-success mb-2">{success}</p>}

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  );
};

export default SellerEditListing;
