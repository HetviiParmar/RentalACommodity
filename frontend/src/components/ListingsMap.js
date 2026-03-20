import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import StarRatingDisplay from './StarRatingDisplay';

// Fix default Leaflet icon paths for bundlers like CRA
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

const MapAutoFit = ({ bounds }) => {
  const map = useMap();

  React.useEffect(() => {
    if (!bounds || bounds.length === 0) return;
    if (bounds.length === 1) {
      map.setView(bounds[0], 12);
    } else {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [bounds, map]);

  return null;
};

const ListingsMap = ({ listings }) => {
  // Extract coordinates for listings that have them
  const markers = useMemo(
    () =>
      (listings || [])
        .filter((l) => l.location?.coordinates?.lat && l.location?.coordinates?.lng)
        .map((l) => ({
          id: l._id,
          title: l.title,
          priceDaily: l.price?.daily,
          rating: l.rating,
          image: l.images && l.images.length > 0 ? l.images[0] : null,
          position: [l.location.coordinates.lat, l.location.coordinates.lng],
          category: l.category,
        })),
    [listings]
  );

  const defaultCenter = useMemo(() => {
    if (markers.length > 0) {
      return markers[0].position;
    }
    // Fallback: center of India
    return [20.5937, 78.9629];
  }, [markers]);

  const bounds = useMemo(() => markers.map((m) => m.position), [markers]);

  return (
    <section className="listings-map-section card">
      <div className="listings-map-header">
        <h3 className="listings-map-title">Map view</h3>
        <p className="listings-map-subtitle">
          {markers.length > 0
            ? `Showing ${markers.length} location${markers.length === 1 ? '' : 's'} based on your filters.`
            : 'No locations plotted yet. Listings will appear here once they have coordinates.'}
        </p>
      </div>
      <div className="listings-map-container">
        <MapContainer
          center={defaultCenter}
          zoom={12}
          scrollWheelZoom
          style={{ height: '100%', width: '100%' }}
          className="listings-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapAutoFit bounds={bounds} />

          {markers.map((m) => (
            <Marker key={m.id} position={m.position}>
              <Popup className="listing-map-popup">
                <div className="listing-map-popup-card">
                  {m.image ? (
                    <img src={m.image} alt={m.title} className="listing-map-popup-image" />
                  ) : (
                    <div className="listing-map-popup-image placeholder">
                      <span className="placeholder-text">
                        {m.category === 'car'
                          ? '🚗 Car'
                          : m.category === 'two-wheeler'
                          ? '🏍️ Two-wheeler'
                          : '🏠 Property'}
                      </span>
                    </div>
                  )}
                  <div className="listing-map-popup-body">
                    <h4 className="listing-map-popup-title">{m.title}</h4>
                    <div className="listing-map-popup-meta">
                      <span className="listing-map-popup-price">
                        {m.priceDaily != null ? `₹${m.priceDaily.toLocaleString()} / day` : 'Price on request'}
                      </span>
                      <span className="listing-map-popup-rating">
                        {m.rating?.count ? (
                          <>
                            <StarRatingDisplay rating={m.rating.average || 0} size={14} />
                            <span className="listing-map-popup-rating-text">
                              {m.rating.average?.toFixed(1)} · {m.rating.count}
                            </span>
                          </>
                        ) : (
                          <span className="listing-map-popup-rating-text muted-text">New</span>
                        )}
                      </span>
                    </div>
                    <Link to={`/listings/${m.id}`} className="btn btn-primary btn-map-popup">
                      View details
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </section>
  );
};

export default ListingsMap;
