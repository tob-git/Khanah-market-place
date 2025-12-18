import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { productAPI, categoryAPI, ratingAPI } from '../services/api';
import BuyerOrders from '../components/BuyerOrders';
import Header from '../components/Header';
import iconImage from '../assets/icon.png';

const BuyerDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const [currentView, setCurrentView] = useState('marketplace');
  const [recentProducts, setRecentProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productRatings, setProductRatings] = useState({});

  useEffect(() => {
    if (currentView === 'marketplace') {
      fetchMarketplaceData();
    }
  }, [currentView]);

  const fetchMarketplaceData = async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes] = await Promise.all([
        productAPI.getAllProducts({ limit: 8, sort: '-createdAt' }),
        categoryAPI.getActiveCategories()
      ]);
      const fetchedProducts = productsRes.data.data || [];
      setRecentProducts(fetchedProducts);
      setCategories(categoriesRes.data.data || []);
      
      // Fetch product ratings
      await fetchProductRatings(fetchedProducts);
    } catch (error) {
      console.error('Error fetching marketplace data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProductRatings = async (products) => {
    try {
      const ratings = {};

      await Promise.all(
        products.map(async (product) => {
          try {
            const response = await ratingAPI.getProductAverageRating(product._id);
            ratings[product._id] = {
              averageRating: response.data.averageRating,
              totalRatings: response.data.totalRatings
            };
          } catch (error) {
            console.error(`Error fetching ratings for product ${product._id}:`, error);
            ratings[product._id] = { averageRating: 0, totalRatings: 0 };
          }
        })
      );

      setProductRatings(ratings);
    } catch (error) {
      console.error('Error fetching product ratings:', error);
    }
  };

  const handleLogout = () => {
    logout();
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--kh-gray-50)' }}>
      <Header currentView={currentView} setCurrentView={setCurrentView} activePage="dashboard" />

      {/* Main Content */}
      <main className="container" style={{ paddingTop: '32px', paddingBottom: '48px' }}>
        {currentView === 'orders' ? (
          <BuyerOrders />
        ) : (
          <>
            {/* Welcome Banner */}
            <div className="hero" style={{ marginBottom: '32px' }}>
              <h1>
                Welcome back, {user?.name}! 👋
              </h1>
              <p>
                Discover amazing products from trusted sellers across Egypt
              </p>
            </div>

        {/* Recently Added Products */}
        <div className="section">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h2>
              Recently Added
            </h2>
            {recentProducts.length > 0 && (
              <button
                onClick={() => navigate('/categories')}
                style={{
                  background: 'transparent',
                  color: '#6b7280',
                  border: 'none',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'color 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#1f2937';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#6b7280';
                }}
              >
                View all →
              </button>
            )}
          </div>

          {loading ? (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '24px'
            }}>
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  style={{
                    background: '#f3f4f6',
                    borderRadius: '12px',
                    height: '340px',
                    animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
                  }}
                />
              ))}
            </div>
          ) : recentProducts.length === 0 ? (
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '60px 30px',
              textAlign: 'center',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📦</div>
              <h3 style={{ color: '#1f2937', marginBottom: '8px', fontSize: '18px', fontWeight: '600' }}>
                No products yet
              </h3>
              <p style={{ color: '#6b7280', margin: 0, fontSize: '14px' }}>
                Check back soon for new products!
              </p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '24px'
            }}>
              {recentProducts.map((product) => (
                <article
                  key={product._id}
                  onClick={() => navigate(`/product/${product._id}`)}
                  className="card"
                  style={{ cursor: 'pointer' }}
                >
                  {/* Product Image Placeholder */}
                  <div
                    style={{
                      width: '100%',
                      height: '200px',
                      background: '#f3f4f6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden'
                    }}
                  >
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                      />
                    ) : (
                      <span style={{ fontSize: '48px' }}>📦</span>
                    )}
                  </div>


                  {/* Product Info */}
                  <div className="body">
                    <h4 style={{
                      margin: '0 0 8px 0',
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#1f2937',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {product.title}
                    </h4>

                    <p style={{
                      margin: '0 0 12px 0',
                      fontSize: '14px',
                      color: '#6b7280',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      lineHeight: '1.4',
                      height: '40px'
                    }}>
                      {product.description || 'No description available'}
                    </p>

                    {product.seller?.serviceAreas && product.seller.serviceAreas.length > 0 && (
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>
                          🚚 Ships to:
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {product.seller.serviceAreas.slice(0, 2).map((area, index) => (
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
                          {product.seller.serviceAreas.length > 2 && (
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
                              +{product.seller.serviceAreas.length - 2}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Product Rating */}
                    {productRatings[product._id] && productRatings[product._id].totalRatings > 0 && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '12px',
                        color: '#6b7280',
                        marginBottom: '8px'
                      }}>
                        <span>⭐ {productRatings[product._id].averageRating}</span>
                        <span>({productRatings[product._id].totalRatings})</span>
                      </div>
                    )}

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--kh-gray-200)'
                    }}>
                      <div className="price">
                        {formatPrice(product.price)}
                      </div>
                      
                      {product.stock > 0 ? (
                        <span className="badge" style={{ background: 'var(--kh-mint-light)', color: 'var(--kh-mint)' }}>
                          In Stock
                        </span>
                      ) : (
                        <span className="badge badge-coral">
                          Out of Stock
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Categories Section */}
        <div className="section">
          <h2>
            Shop by Category
          </h2>

          {loading ? (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: '20px'
            }}>
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  style={{
                    background: '#f3f4f6',
                    borderRadius: '12px',
                    height: '140px',
                    animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
                  }}
                />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '60px 30px',
              textAlign: 'center',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📂</div>
              <h3 style={{ color: '#1f2937', marginBottom: '8px', fontSize: '18px', fontWeight: '600' }}>
                No categories available
              </h3>
              <p style={{ color: '#6b7280', margin: 0, fontSize: '14px' }}>
                Categories will appear here once they are added.
              </p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: '20px'
            }}>
              {categories.map((category) => (
                <div
                  key={category._id}
                  onClick={() => navigate(`/category/${category._id}`)}
                  style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.05)';
                  }}
                >
                  <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '12px',
                    background: '#f3f4f6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '28px',
                    flexShrink: 0
                  }}>
                    📦
                  </div>
                  
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h4 style={{
                      margin: '0 0 4px 0',
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#1f2937',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {category.name}
                    </h4>
                    {category.description && (
                      <p style={{
                        margin: 0,
                        fontSize: '13px',
                        color: '#6b7280',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {category.description}
                      </p>
                    )}
                  </div>

                  <div style={{
                    color: '#9ca3af',
                    fontSize: '18px',
                    flexShrink: 0
                  }}>
                    →
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
          </>
        )}
      </main>
    </div>
  );
};

export default BuyerDashboard;
