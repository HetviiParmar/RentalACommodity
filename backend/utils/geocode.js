const axios = require('axios');

// Simple geocoding helper using OpenStreetMap Nominatim.
// NOTE: This is suitable for development/small volumes. For production,
// consider a paid/geocoding provider with proper API key and rate limits.
async function geocodeListingLocation(location) {
  if (!location) return null;
  const { address, city, state, pincode } = location;

  const parts = [address, city, state, pincode].filter(Boolean);
  if (!parts.length) return null;

  const q = parts.join(', ');

  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q,
        format: 'json',
        limit: 1,
      },
      headers: {
        'User-Agent': 'rental-commodity/1.0 (dev geocoding)',
      },
      timeout: 8000,
    });

    const data = response.data;
    if (!Array.isArray(data) || data.length === 0) {
      return null;
    }

    const first = data[0];
    const lat = parseFloat(first.lat);
    const lng = parseFloat(first.lon);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return null;
    }

    return { lat, lng };
  } catch (err) {
    console.error('Geocoding failed for address:', q, err.message || err);
    return null;
  }
}

module.exports = { geocodeListingLocation };
