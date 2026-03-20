import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { listingService, wishlistService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ListingsMap from '../components/ListingsMap';

const Listings = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isSeller } = useAuth();

  const queryParams = new URLSearchParams(location.search);
  const initialCategory = queryParams.get('category') || '';

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [city, setCity] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [listings, setListings] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wishlistIds, setWishlistIds] = useState([]);

  const buildFilterParams = (overridePage) => {
    let sortBy;
    if (sort === 'price_low') sortBy = 'price_asc';
    else if (sort === 'top_rated') sortBy = 'rating.average';
    else sortBy = 'createdAt';

    const params = {
      page: overridePage || page,
      limit: 12,
      sortBy,
    };

    if (search) params.search = search;
    if (category) params.category = category;
    if (city) params.city = city;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;

    return params;
  };

  const loadListings = async (overridePage) => {
    setLoading(true);
    setError(null);
    try {
      const filters = buildFilterParams(overridePage);
      const data = await listingService.getListings(filters);
      setListings(data.data || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
      setPage(data.page || 1);

      // update URL query for shareable filters
      const qp = new URLSearchParams();
      if (filters.search) qp.set('search', filters.search);
      if (filters.category) qp.set('category', filters.category);
      if (filters.city) qp.set('city', filters.city);
      if (filters.minPrice) qp.set('minPrice', filters.minPrice);
      if (filters.maxPrice) qp.set('maxPrice', filters.maxPrice);
      qp.set('sort', sort);
      qp.set('page', filters.page);
      navigate(`/listings?${qp.toString()}`, { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // initial load when page mounts or category from URL changes
    loadListings(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  // Load wishlist for logged-in non-seller users
  useEffect(() => {
    const loadWishlist = async () => {
      if (!isAuthenticated || isSeller) return;
      try {
        const data = await wishlistService.getWishlist();
        const ids = (data.data || []).map((l) => l._id || l.id);
        setWishlistIds(ids);
      } catch (e) {
        // ignore wishlist errors on browse page
      }
    };
    loadWishlist();
  }, [isAuthenticated, isSeller]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadListings(1);
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setCity('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    loadListings(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pages) return;
    loadListings(newPage);
  };

  const formatPrice = (value) => {
    if (!value && value !== 0) return '-';
    return `₹${value.toLocaleString()}`;
  };

  const isInWishlist = (id) => wishlistIds.includes(id);

  const toggleWishlist = async (listingId) => {
    if (!isAuthenticated || isSeller) {
      navigate('/login');
      return;
    }
    try {
      if (isInWishlist(listingId)) {
        await wishlistService.remove(listingId);
        setWishlistIds((prev) => prev.filter((id) => id !== listingId));
      } else {
        await wishlistService.add(listingId);
        setWishlistIds((prev) => [...prev, listingId]);
      }
    } catch (e) {
      // could show toast/error later
    }
  };

  return (
    <div className="listings-page">
      <div className="listings-hero">
        <div className="container">
          <h1 className="listings-title">Browse Rentals</h1>
          <p className="listings-subtitle">
            Find verified properties, cars, and two-wheelers that match your needs.
          </p>
        </div>
      </div>

      <div className="container listings-content">
        {/* Filters Bar */}
        <section className="listings-filters card">
          <form onSubmit={handleSearchSubmit} className="listings-filters-grid">
            <div className="form-group">
              <label className="form-label">Search</label>
              <input
                type="text"
                className="form-input"
                placeholder="Location, title, keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All categories</option>
                <option value="property">Property</option>
                <option value="car">Car</option>
                <option value="two-wheeler">Two-wheeler</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Mumbai, Delhi"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Price range (per day)</label>
              <div className="listings-price-range">
                <input
                  type="number"
                  className="form-input"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
                <span className="listings-price-separator">-</span>
                <input
                  type="number"
                  className="form-input"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Sort by</label>
              <select
                className="form-input"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="price_low">Price: Low to High</option>
                <option value="top_rated">Top Rated</option>
              </select>
            </div>

            <div className="listings-filter-actions">
              <button type="submit" className="btn btn-primary">
                Search
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleClearFilters}
              >
                Clear filters
              </button>
            </div>
          </form>
        </section>

        {/* Results + Summary */}
        <section className="listings-results-header">
          <p className="listings-results-count">
            {loading
              ? 'Loading listings...'
              : `${total} listing${total === 1 ? '' : 's'} found`}
          </p>
        </section>

        {/* Unified map view for all filtered listings */}
        <ListingsMap listings={listings} />

        {error && (
          <div className="card mb-3">
            <p className="text-error">{error}</p>
          </div>
        )}

        {/* Listings Grid */}
        <section className="listings-grid">
          {loading && !listings.length ? (
            <div className="spinner" />
          ) : listings.length === 0 ? (
            <div className="card">
              <p>No listings match your filters. Try adjusting them.</p>
            </div>
          ) : (
            listings.map((listing) => {
              const imageUrl =
                listing.images && listing.images.length > 0
                  ? listing.images[0]
                  : null;

              return (
                <article key={listing._id} className="listing-card card">
                  <div className="listing-card-image-wrapper">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={listing.title}
                        className="listing-card-image"
                      />
                    ) : (
                      <div className="listing-card-image placeholder">
                        <span className="placeholder-text">
                          {listing.category === 'car'
                            ? '🚗 Car'
                            : listing.category === 'two-wheeler'
                            ? '🏍️ Two-wheeler'
                            : '🏠 Property'}
                        </span>
                      </div>
                    )}
                    <span className="listing-category-badge">
                      {listing.category === 'car'
                        ? 'Car'
                        : listing.category === 'two-wheeler'
                        ? 'Two-wheeler'
                        : 'Property'}
                    </span>
                  </div>

                  <div className="listing-card-body">
                    <h3 className="listing-card-title">{listing.title}</h3>
                    <p className="listing-card-location">
                      {listing.location?.city}, {listing.location?.state}
                    </p>

                    <div className="listing-card-meta">
                      <div className="listing-card-price">
                        {formatPrice(listing.price?.daily)}
                        <span className="listing-card-price-unit"> / day</span>
                      </div>
                      <div className="listing-card-rating">
                        <span className="stars">★</span>
                        <span>
                          {listing.rating?.average?.toFixed(1) || 'New'}
                          {listing.rating?.count
                            ? ` (${listing.rating.count})`
                            : ''}
                        </span>
                      </div>
                    </div>

                    <p className="listing-card-description">
                      {listing.description?.length > 120
                        ? `${listing.description.substring(0, 117)}...`
                        : listing.description}
                    </p>

                    <div className="listing-card-actions">
                      <button
                        type="button"
                        className={
                          isInWishlist(listing._id)
                            ? 'btn btn-secondary'
                            : 'btn btn-outline'
                        }
                        onClick={() => toggleWishlist(listing._id)}
                      >
                        {isInWishlist(listing._id) ? '♥ Wishlisted' : '♡ Wishlist'}
                      </button>
                      <Link
                        to={`/listings/${listing._id}`}
                        className="btn btn-outline"
                      >
                        View details
                      </Link>
                      <Link
                        to={`/payment/${listing._id}`}
                        className="btn btn-secondary"
                      >
                        Book now
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Pagination */}
        {pages > 1 && (
          <section className="listings-pagination">
            <button
              className="btn btn-outline"
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
            >
              Previous
            </button>
            <span className="listings-pagination-info">
              Page {page} of {pages}
            </span>
            <button
              className="btn btn-outline"
              onClick={() => handlePageChange(page + 1)}
              disabled={page === pages}
            >
              Next
            </button>
          </section>
        )}
      </div>
    </div>
  );
};

export default Listings;
