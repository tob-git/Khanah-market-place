import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productAPI, flagAPI, ratingAPI } from '../services/api';
import FlagDetailsModal from '../components/FlagDetailsModal';

const CategoryProducts = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [allProducts, setAllProducts] = useState([]); // all fetched products (unfiltered)
  const [products, setProducts] = useState([]); // filtered/sorted products displayed
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flagCounts, setFlagCounts] = useState({});
  const [showFlagDetails, setShowFlagDetails] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [sellerRatings, setSellerRatings] = useState({});
  // Filter state
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState(''); // 'price_asc' | 'price_desc' | 'newest'

  useEffect(() => {
    // initial load without filters
    fetchCategoryProducts();
  }, [categoryId]);

  // Debounced instant search + filters
  useEffect(() => {
    const timer = setTimeout(() => {
      applyFilters();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, minPrice, maxPrice, sort, allProducts]);

  const fetchCategoryProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getProductsByCategory(categoryId);
      setCategory(response.data.category);
      const fetched = response.data.data || [];
      setAllProducts(fetched);
      setProducts(fetched); // initially display all
      setError('');

      // Fetch flag counts for all sellers
      await fetchFlagCounts(fetched);

      // Fetch seller ratings
      await fetchSellerRatings(fetched);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err.response?.data?.message || 'Failed to load products. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const fetchFlagCounts = async (products) => {
    try {
      const sellerIds = [...new Set(products.map(p => p.seller?._id).filter(id => id))];
      const counts = {};

      await Promise.all(
        sellerIds.map(async (sellerId) => {
          try {
            const response = await flagAPI.getUserFlagCount(sellerId);
            counts[sellerId] = response.data.count;
          } catch (error) {
            console.error(`Error fetching flag count for seller ${sellerId}:`, error);
            counts[sellerId] = 0;
          }
        })
      );

      setFlagCounts(counts);
    } catch (error) {
      console.error('Error fetching flag counts:', error);
    }
  };

  const fetchSellerRatings = async (products) => {
    try {
      const sellerIds = [...new Set(products.map(p => p.seller?._id).filter(id => id))];
      const ratings = {};

      await Promise.all(
        sellerIds.map(async (sellerId) => {
          try {
            const response = await ratingAPI.getSellerAverageRating(sellerId);
            ratings[sellerId] = {
              averageRating: response.data.averageRating,
              totalRatings: response.data.totalRatings
            };
          } catch (error) {
            console.error(`Error fetching rating for seller ${sellerId}:`, error);
            ratings[sellerId] = { averageRating: 0, totalRatings: 0 };
          }
        })
      );

      setSellerRatings(ratings);
    } catch (error) {
      console.error('Error fetching seller ratings:', error);
    }
  };

  const handleShowFlagDetails = (userId, userName, userRole) => {
    setSelectedUser({ id: userId, name: userName, role: userRole });
    setShowFlagDetails(true);
  };

  const handleCloseFlagDetails = () => {
    setShowFlagDetails(false);
    setSelectedUser(null);
  };

  const applyFilters = () => {
    let filtered = [...allProducts];

    // Search filter (title, description, tags)
    if (search.trim()) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(p =>
        p.title?.toLowerCase().includes(searchLower) ||
        p.description?.toLowerCase().includes(searchLower) ||
        (p.tags && p.tags.some(tag => tag.toLowerCase().includes(searchLower)))
      );
    }

    // Price filters
    if (minPrice !== '') {
      const min = parseFloat(minPrice);
      if (!isNaN(min)) {
        filtered = filtered.filter(p => p.price >= min);
      }
    }
    if (maxPrice !== '') {
      const max = parseFloat(maxPrice);
      if (!isNaN(max)) {
        filtered = filtered.filter(p => p.price <= max);
      }
    }

    // Sorting
    if (sort === 'price_asc') {
      filtered = filtered.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      filtered = filtered.sort((a, b) => b.price - a.price);
    } else if (sort === 'newest') {
      filtered = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    setProducts(filtered);

    // Validate price range
    if (minPrice && maxPrice && parseFloat(minPrice) > parseFloat(maxPrice)) {
      setError('Minimum price cannot be greater than maximum price.');
    } else {
      setError('');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const formatDeliveryTime = (deliveryTime) => {
    if (deliveryTime.min === deliveryTime.max) {
      return `${deliveryTime.min} ${deliveryTime.min === 1 ? 'day' : 'days'}`;
    }
    return `${deliveryTime.min}-${deliveryTime.max} days`;
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>⏳</div>
          <p style={{ color: '#666', fontSize: '18px' }}>Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      {/* Header */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '20px 0',
        marginBottom: '40px'
      }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1 style={{ margin: 0, color: '#333', fontSize: '32px' }}>
              📦 {category?.name || 'Category'}
            </h1>
            {category?.description && (
              <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '16px' }}>
                {category.description}
              </p>
            )}
          </div>
          <button
            onClick={() => navigate('/categories')}
            style={{
              background: '#007bff',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            ← Back to Categories
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container" style={{ paddingBottom: '40px' }}>
        {error && (
          <div style={{
            background: 'rgba(220, 53, 69, 0.1)',
            border: '1px solid rgba(220, 53, 69, 0.3)',
            borderRadius: '10px',
            padding: '15px',
            marginBottom: '20px',
            color: '#dc3545'
          }}>
            {error}
          </div>
        )}

        {/* Filters */}
        <div style={{
          marginBottom: '20px',
          padding: '15px',
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '10px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)',
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', flex: '1 1 220px' }}
          />

          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min price"
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', width: '120px' }}
          />

          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max price"
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', width: '120px' }}
          />

          <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd' }}>
            <option value="">Sort</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
            <option value="newest">Newest</option>
          </select>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
            <button
              onClick={() => {
                setSearch('');
                setMinPrice('');
                setMaxPrice('');
                setSort('');
                setError('');
              }}
              style={{ background: '#6c757d', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer' }}
            >
              Clear
            </button>
          </div>
        </div>

        {/* Product Count */}
        <div style={{
          marginBottom: '25px',
          padding: '15px 20px',
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '10px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)'
        }}>
          <p style={{ margin: 0, color: '#333', fontSize: '16px' }}>
            <strong>{products.length}</strong> {products.length === 1 ? 'product' : 'products'} found
          </p>
        </div>

        {products.length === 0 ? (
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: '15px',
            padding: '60px 30px',
            textAlign: 'center',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>📦</div>
            <h3 style={{ color: '#333', marginBottom: '10px' }}>No Products Found</h3>
            <p style={{ color: '#666', marginBottom: '20px' }}>
              There are no active products in this category yet.
            </p>
            <button
              onClick={() => navigate('/categories')}
              style={{
                background: '#007bff',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              Browse Other Categories
            </button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '25px'
          }}>
            {products.map((product) => (
              <div
                key={product._id}
                onClick={() => navigate(`/product/${product._id}`)}
                style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '15px',
                  overflow: 'hidden',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1)';
                }}
              >
                {/* Product Image Placeholder */}
                <div style={{
                  height: '200px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '64px'
                }}>
                  📦
                </div>

                {/* Product Info */}
                <div style={{ padding: '20px' }}>
                  <h3 style={{
                    margin: '0 0 10px 0',
                    color: '#333',
                    fontSize: '18px',
                    fontWeight: '600',
                    lineHeight: '1.4'
                  }}>
                    {product.title}
                  </h3>

                  <p style={{
                    margin: '0 0 15px 0',
                    color: '#666',
                    fontSize: '14px',
                    lineHeight: '1.5',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {product.description}
                  </p>

                  {product.seller?.serviceAreas && product.seller.serviceAreas.length > 0 && (
                    <div style={{ marginBottom: '15px' }}>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>
                        🚚 Ships to:
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {product.seller.serviceAreas.slice(0, 3).map((area, index) => (
                          <span
                            key={index}
                            style={{
                              backgroundColor: '#dbeafe',
                              color: '#1e40af',
                              padding: '2px 6px',
                              borderRadius: '8px',
                              fontSize: '11px',
                              fontWeight: '500'
                            }}
                          >
                            {area.governorate}
                          </span>
                        ))}
                        {product.seller.serviceAreas.length > 3 && (
                          <span
                            style={{
                              backgroundColor: '#f3f4f6',
                              color: '#6b7280',
                              padding: '2px 6px',
                              borderRadius: '8px',
                              fontSize: '11px',
                              fontWeight: '500'
                            }}
                          >
                            +{product.seller.serviceAreas.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Price */}
                  <div style={{
                    fontSize: '24px',
                    color: '#28a745',
                    fontWeight: 'bold',
                    marginBottom: '15px'
                  }}>
                    {formatPrice(product.price)}
                  </div>

                  {/* Product Details */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    marginBottom: '15px',
                    paddingTop: '15px',
                    borderTop: '1px solid #eee'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#666' }}>
                      <span>📦</span>
                      <span>Stock: <strong>{product.stock > 0 ? product.stock : 'Out of Stock'}</strong></span>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#666' }}>
                      <span>🚚</span>
                      <span>Delivery: <strong>{formatDeliveryTime(product.deliveryTime)}</strong></span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#666' }}>
                      <span>🏪</span>
                      <span>Seller: <strong>{product.seller?.name || 'Unknown'}</strong></span>
                      {product.seller && sellerRatings[product.seller._id]?.totalRatings > 0 && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '12px', color: '#fbbf24' }}>
                          ⭐ {sellerRatings[product.seller._id].averageRating} ({sellerRatings[product.seller._id].totalRatings})
                        </span>
                      )}
                      {product.seller && (
                        <button
                          onClick={() => handleShowFlagDetails(product.seller._id, product.seller.name, 'seller')}
                          style={{
                            background: flagCounts[product.seller._id] > 0 ? '#fef2f2' : '#f0f9ff',
                            color: flagCounts[product.seller._id] > 0 ? '#dc2626' : '#0369a1',
                            border: 'none',
                            padding: '2px 6px',
                            borderRadius: '10px',
                            fontSize: '11px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '2px'
                          }}
                          title="View seller flags"
                        >
                          🚩 {flagCounts[product.seller._id] || 0}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Tags */}
                  {product.tags && product.tags.length > 0 && (
                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '5px'
                    }}>
                      {product.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          style={{
                            background: 'rgba(102, 126, 234, 0.1)',
                            color: '#667eea',
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: '500'
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Flag Details Modal */}
      {showFlagDetails && selectedUser && (
        <FlagDetailsModal
          isOpen={showFlagDetails}
          onClose={handleCloseFlagDetails}
          userId={selectedUser.id}
          userName={selectedUser.name}
          userRole={selectedUser.role}
        />
      )}
    </div>
  );
};

export default CategoryProducts;
