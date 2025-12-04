import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { productAPI, categoryAPI } from '../services/api';
import BuyerOrders from '../components/BuyerOrders';
import iconImage from '../assets/icon.png';

const BuyerDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const [currentView, setCurrentView] = useState('marketplace');
  const [recentProducts, setRecentProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    if (currentView === 'marketplace') {
      fetchMarketplaceData();
    }
  }, [currentView]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchMarketplaceData = async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes] = await Promise.all([
        productAPI.getAllProducts({ limit: 8, sort: '-createdAt' }),
        categoryAPI.getActiveCategories()
      ]);
      setRecentProducts(productsRes.data.data || []);
      setCategories(categoriesRes.data.data || []);
    } catch (error) {
      console.error('Error fetching marketplace data:', error);
    } finally {
      setLoading(false);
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
    <div style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      {/* Header */}
      <header style={{
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
      }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 0'
        }}>
          {/* Logo/Brand */}
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px',
              cursor: 'pointer'
            }}
            onClick={() => navigate('/dashboard')}
          >
            <img 
              src={iconImage} 
              alt="Khanah Logo" 
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                objectFit: 'cover'
              }}
            />
            <h1 style={{ 
              margin: 0, 
              color: '#1f2937', 
              fontSize: '24px',
              fontWeight: '600'
            }}>
              Khanah
            </h1>
          </div>

          {/* Navigation */}
          <nav style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '24px' 
          }}>
            <button
              onClick={() => setCurrentView('marketplace')}
              style={{
                background: 'transparent',
                color: currentView === 'marketplace' ? '#1f2937' : '#6b7280',
                border: 'none',
                padding: '8px 16px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: currentView === 'marketplace' ? '600' : '400',
                borderBottom: currentView === 'marketplace' ? '2px solid #1f2937' : '2px solid transparent'
              }}
            >
              Home
            </button>

            <button
              onClick={() => navigate('/categories')}
              style={{
                background: 'transparent',
                color: '#6b7280',
                border: 'none',
                padding: '8px 16px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: '400'
              }}
            >
              Categories
            </button>

            <button
              onClick={() => setCurrentView('orders')}
              style={{
                background: 'transparent',
                color: currentView === 'orders' ? '#1f2937' : '#6b7280',
                border: 'none',
                padding: '8px 16px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: currentView === 'orders' ? '600' : '400',
                borderBottom: currentView === 'orders' ? '2px solid #1f2937' : '2px solid transparent'
              }}
            >
              My Orders
            </button>

            {/* Cart Icon */}
            <button
              onClick={() => navigate('/cart')}
              style={{
                position: 'relative',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: '24px',
                padding: '8px'
              }}
            >
              🛒
              {totalItems > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '2px',
                  right: '2px',
                  background: '#dc2626',
                  color: 'white',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {totalItems}
                </span>
              )}
            </button>

            {/* Profile Menu */}
            <div style={{ position: 'relative' }} ref={profileMenuRef}>
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: '#f3f4f6',
                  border: '2px solid #e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: '18px',
                  transition: 'all 0.2s ease'
                }}
              >
                👤
              </button>

              {/* Dropdown Menu */}
              {showProfileMenu && (
                <div style={{
                  position: 'absolute',
                  top: '50px',
                  right: 0,
                  width: '280px',
                  background: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                  border: '1px solid #e5e7eb',
                  overflow: 'hidden',
                  zIndex: 1001
                }}>
                  {/* Profile Info */}
                  <div style={{
                    padding: '20px',
                    borderBottom: '1px solid #e5e7eb',
                    background: '#f9fafb'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      marginBottom: '8px'
                    }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: '#1f2937',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        marginRight: '12px'
                      }}>
                        👤
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: '16px',
                          fontWeight: '600',
                          color: '#1f2937',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {user?.name}
                        </div>
                        <div style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {user?.email}
                        </div>
                      </div>
                    </div>
                    <div style={{
                      display: 'inline-block',
                      padding: '4px 10px',
                      background: '#e5e7eb',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#374151',
                      fontWeight: '500',
                      textTransform: 'capitalize'
                    }}>
                      {user?.role}
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div style={{ padding: '8px' }}>
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        navigate('/profile');
                      }}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        background: 'transparent',
                        border: 'none',
                        textAlign: 'left',
                        cursor: 'pointer',
                        borderRadius: '8px',
                        fontSize: '14px',
                        color: '#374151',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        transition: 'background 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#f3f4f6';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <span style={{ fontSize: '18px' }}>👤</span>
                      <span>My Profile</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        setCurrentView('orders');
                      }}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        background: 'transparent',
                        border: 'none',
                        textAlign: 'left',
                        cursor: 'pointer',
                        borderRadius: '8px',
                        fontSize: '14px',
                        color: '#374151',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        transition: 'background 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#f3f4f6';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <span style={{ fontSize: '18px' }}>📦</span>
                      <span>My Orders</span>
                    </button>
                  </div>

                  <div style={{
                    borderTop: '1px solid #e5e7eb',
                    padding: '8px'
                  }}>
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        handleLogout();
                      }}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        background: 'transparent',
                        border: 'none',
                        textAlign: 'left',
                        cursor: 'pointer',
                        borderRadius: '8px',
                        fontSize: '14px',
                        color: '#dc2626',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        transition: 'background 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#fef2f2';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <span style={{ fontSize: '18px' }}>🚪</span>
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container" style={{ paddingTop: '32px', paddingBottom: '48px' }}>
        {currentView === 'orders' ? (
          <BuyerOrders />
        ) : (
          <>
            {/* Welcome Banner */}
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '40px',
              marginBottom: '32px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
              border: '1px solid #e5e7eb'
            }}>
              <h2 style={{
                margin: '0 0 8px 0',
                fontSize: '32px',
                fontWeight: '600',
                color: '#1f2937'
              }}>
                Welcome back, {user?.name}! 👋
              </h2>
              <p style={{
                margin: 0,
                fontSize: '16px',
                color: '#6b7280'
              }}>
                Discover amazing products from trusted sellers
              </p>
            </div>

        {/* Recently Added Products */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            <h3 style={{
              margin: 0,
              fontSize: '24px',
              fontWeight: '600',
              color: '#1f2937'
            }}>
              Recently Added
            </h3>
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
                <div
                  key={product._id}
                  onClick={() => navigate(`/product/${product._id}`)}
                  style={{
                    background: 'white',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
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
                  {/* Product Image Placeholder */}
                  <div style={{
                    width: '100%',
                    height: '200px',
                    background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '48px'
                  }}>
                    📦
                  </div>

                  {/* Product Info */}
                  <div style={{ padding: '16px' }}>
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

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: '12px',
                      borderTop: '1px solid #e5e7eb'
                    }}>
                      <span style={{
                        fontSize: '20px',
                        fontWeight: '600',
                        color: '#1f2937'
                      }}>
                        {formatPrice(product.price)}
                      </span>
                      
                      {product.stock > 0 ? (
                        <span style={{
                          fontSize: '12px',
                          color: '#059669',
                          background: '#d1fae5',
                          padding: '4px 8px',
                          borderRadius: '6px',
                          fontWeight: '500'
                        }}>
                          In Stock
                        </span>
                      ) : (
                        <span style={{
                          fontSize: '12px',
                          color: '#dc2626',
                          background: '#fee2e2',
                          padding: '4px 8px',
                          borderRadius: '6px',
                          fontWeight: '500'
                        }}>
                          Out of Stock
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Categories Section */}
        <div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            <h3 style={{
              margin: 0,
              fontSize: '24px',
              fontWeight: '600',
              color: '#1f2937'
            }}>
              Shop by Category
            </h3>
          </div>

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
