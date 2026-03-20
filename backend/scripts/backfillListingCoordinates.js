// Backfill missing location.coordinates for listings
// Run with: node scripts/backfillListingCoordinates.js

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/database');
const Listing = require('../models/Listing');
const { geocodeListingLocation } = require('../utils/geocode');

async function run() {
  await connectDB();

  const filter = {
    $or: [
      { 'location.coordinates': { $exists: false } },
      { 'location.coordinates.lat': { $exists: false } },
      { 'location.coordinates.lng': { $exists: false } },
    ],
  };

  const listings = await Listing.find(filter).limit(2000); // safety limit
  console.log(`Found ${listings.length} listings without coordinates`);

  for (const listing of listings) {
    const loc = listing.location;
    if (!loc) continue;

    const coords = await geocodeListingLocation(loc);
    if (!coords) {
      console.log(`No coordinates found for listing ${listing._id} (${listing.title})`);
      continue;
    }

    listing.location.coordinates = coords;
    await listing.save();
    console.log(`Updated ${listing._id} -> lat=${coords.lat}, lng=${coords.lng}`);

    // Be polite to the geocoding service
    await new Promise((r) => setTimeout(r, 1000));
  }

  console.log('Done backfilling coordinates');
  process.exit(0);
}

run().catch((err) => {
  console.error('Backfill failed:', err);
  process.exit(1);
});
