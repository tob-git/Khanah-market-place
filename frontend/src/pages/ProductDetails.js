import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { productAPI } from '../services/api';
import AISummary from '../components/AISummary';
import ProductReviews from '../components/ProductReviews';

const ProductDetails = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    fetchProductDetails();
  }, [productId]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getProductById(productId);
      setProduct(response.data.data);
      setError('');
    } catch (err) {
      console.error('Error fetching product:', err);
      setError(err.response?.data?.message || 'Failed to load product details');
    } finally {
      setLoading(false);
    }
  };  const formatPrice = (price) => {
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

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>⏳</div>
          <p style={{ color: '#666', fontSize: '18px' }}>Loading product...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--kh-gray-50)' }}>
        <div className="empty-state" style={{
          background: 'var(--kh-white)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--kh-gray-200)',
          maxWidth: '400px',
          padding: '60px 30px'
        }}>
          <div className="empty-state-icon">❌</div>
          <h3>Product Not Found</h3>
          <p>
            {error || 'The product you are looking for does not exist.'}
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn btn-primary"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      {/* Header */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '20px 0',
        marginBottom: '40px',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h1 style={{ margin: 0, color: '#1f2937', fontSize: '24px', fontWeight: '600' }}>
            Product Details
          </h1>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: '#6c757d',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            ← Back
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container" style={{ paddingBottom: '40px' }}>
        <div style={{
          background: 'white',
          borderRadius: '12px',
          overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '40px',
            padding: '40px'
          }}>
            {/* Product Image */}
            <div>
              <div style={{
                width: '100%',
                height: '400px',
                background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '120px',
                overflow: 'hidden'
              }}>
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[0]}
                    alt={product.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23f3f4f6" width="400" height="400"/%3E%3Ctext x="50%25" y="50%25" font-size="120" text-anchor="middle" dy=".3em"%3E📦%3C/text%3E%3C/svg%3E';
                    }}
                  />
                ) : (
                  '📦'
                )}
              </div>
            </div>

            {/* Product Info */}
            <div>
              <h2 style={{
                margin: '0 0 16px 0',
                color: '#1f2937',
                fontSize: '32px',
                fontWeight: '600'
              }}>
                {product.title}
              </h2>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '24px'
              }}>
                <span style={{
                  fontSize: '36px',
                  color: '#28a745',
                  fontWeight: 'bold'
                }}>
                  {formatPrice(product.price)}
                </span>
                
                {product.stock > 0 ? (
                  <span style={{
                    fontSize: '14px',
                    color: '#059669',
                    background: '#d1fae5',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontWeight: '500'
                  }}>
                    In Stock ({product.stock} available)
                  </span>
                ) : (
                  <span style={{
                    fontSize: '14px',
                    color: '#dc2626',
                    background: '#fee2e2',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontWeight: '500'
                  }}>
                    Out of Stock
                  </span>
                )}
              </div>

              <div style={{
                padding: '20px',
                background: '#f9fafb',
                borderRadius: '8px',
                marginBottom: '24px'
              }}>
                <h3 style={{
                  margin: '0 0 12px 0',
                  color: '#1f2937',
                  fontSize: '18px',
                  fontWeight: '600'
                }}>
                  Description
                </h3>
                <p style={{
                  margin: 0,
                  color: '#6b7280',
                  fontSize: '15px',
                  lineHeight: '1.6'
                }}>
                  {product.description}
                </p>
              </div>

              {/* Product Details */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                marginBottom: '24px',
                padding: '20px',
                background: '#f9fafb',
                borderRadius: '8px'
              }}>
                <h3 style={{
                  margin: '0 0 8px 0',
                  color: '#1f2937',
                  fontSize: '18px',
                  fontWeight: '600'
                }}>
                  Product Information
                </h3>

                {/* Seller Flag Information */}
                {product.sellerFlagInfo && product.sellerFlagInfo.totalFlags > 0 && (
                  <div style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '8px',
                    padding: '16px',
                    marginBottom: '12px'
                  }}>
                    <h4 style={{
                      margin: '0 0 12px 0',
                      color: '#dc2626',
                      fontSize: '16px',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      ⚠️ Seller Warning
                    </h4>
                    <p style={{
                      margin: '0 0 8px 0',
                      color: '#991b1b',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}>
                      This seller has received {product.sellerFlagInfo.totalFlags} flag{product.sellerFlagInfo.totalFlags !== 1 ? 's' : ''}
                    </p>
                    
                    {product.sellerFlagInfo.recentFlags && product.sellerFlagInfo.recentFlags.length > 0 && (
                      <div style={{ marginTop: '12px' }}>
                        <p style={{
                          margin: '0 0 8px 0',
                          color: '#7f1d1d',
                          fontSize: '13px',
                          fontWeight: '600'
                        }}>
                          Recent flags:
                        </p>
                        {product.sellerFlagInfo.recentFlags.map((flag, index) => (
                          <div 
                            key={index}
                            style={{
                              background: 'white',
                              border: '1px solid #fecaca',
                              borderRadius: '6px',
                              padding: '10px',
                              marginBottom: '8px',
                              fontSize: '13px'
                            }}
                          >
                            <div style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              marginBottom: '4px'
                            }}>
                              <span style={{ 
                                color: '#991b1b',
                                fontWeight: '500',
                                flex: 1
                              }}>
                                {flag.reason}
                              </span>
                              {flag.isRelatedToCurrentProduct && (
                                <span style={{
                                  background: '#dc2626',
                                  color: 'white',
                                  fontSize: '11px',
                                  padding: '2px 8px',
                                  borderRadius: '4px',
                                  fontWeight: '600',
                                  marginLeft: '8px',
                                  whiteSpace: 'nowrap'
                                }}>
                                  THIS PRODUCT
                                </span>
                              )}
                            </div>
                            <span style={{
                              color: '#6b7280',
                              fontSize: '12px'
                            }}>
                              {new Date(flag.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '15px' }}>
                  <span style={{ fontWeight: '600', color: '#374151', minWidth: '140px' }}>Category:</span>
                  <span style={{ color: '#6b7280' }}>{product.category?.name || 'N/A'}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '15px' }}>
                  <span style={{ fontWeight: '600', color: '#374151', minWidth: '140px' }}>Seller:</span>
                  <span style={{ color: '#6b7280' }}>{product.seller?.name || 'Unknown'}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '15px' }}>
                  <span style={{ fontWeight: '600', color: '#374151', minWidth: '140px' }}>Delivery Time:</span>
                  <span style={{ color: '#6b7280' }}>{formatDeliveryTime(product.deliveryTime)}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '15px' }}>
                  <span style={{ fontWeight: '600', color: '#374151', minWidth: '140px' }}>Stock:</span>
                  <span style={{ color: '#6b7280' }}>{product.stock > 0 ? `${product.stock} items` : 'Out of Stock'}</span>
                </div>

                {product.seller?.serviceAreas && product.seller.serviceAreas.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', fontSize: '15px' }}>
                    <span style={{ fontWeight: '600', color: '#374151', minWidth: '140px', paddingTop: '2px' }}>Service Areas:</span>
                    <div style={{ flex: 1 }}>
                      {product.seller.serviceAreas.map((area, index) => (
                        <div key={index} style={{ marginBottom: '8px' }}>
                          <div style={{
                            backgroundColor: '#dbeafe',
                            color: '#1e40af',
                            padding: '4px 8px',
                            borderRadius: '6px',
                            fontSize: '13px',
                            fontWeight: '600',
                            display: 'inline-block',
                            marginBottom: '4px',
                            border: '1px solid #3b82f6'
                          }}>
                            {area.governorate}
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginLeft: '8px' }}>
                            {area.cities.map((city, cityIndex) => (
                              <span
                                key={cityIndex}
                                style={{
                                  backgroundColor: '#f3f4f6',
                                  color: '#374151',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                  fontWeight: '500'
                                }}
                              >
                                {city}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* AI Summary */}
              <AISummary 
                productId={product._id} 
                productName={product.name} 
              />

              {/* Product Reviews */}
              <ProductReviews 
                productId={product._id} 
                productName={product.name} 
              />

              {/* Tags */}
              {product.tags && product.tags.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{
                    margin: '0 0 12px 0',
                    color: '#1f2937',
                    fontSize: '18px',
                    fontWeight: '600'
                  }}>
                    Tags
                  </h3>
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}>
                    {product.tags.map((tag, index) => (
                      <span
                        key={index}
                        style={{
                          background: '#e5e7eb',
                          color: '#374151',
                          padding: '6px 14px',
                          borderRadius: '16px',
                          fontSize: '14px',
                          fontWeight: '500'
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Selector and Add to Cart */}
              {product.stock > 0 && (
                <div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    marginBottom: '16px'
                  }}>
                    <label style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#1f2937'
                    }}>
                      Quantity:
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        style={{
                          width: '36px',
                          height: '36px',
                          background: '#f3f4f6',
                          border: '1px solid #e5e7eb',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '18px',
                          fontWeight: 'bold',
                          color: '#374151'
                        }}
                      >
                        -
                      </button>
                      <span style={{
                        fontSize: '18px',
                        fontWeight: '600',
                        color: '#1f2937',
                        minWidth: '40px',
                        textAlign: 'center'
                      }}>
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                        style={{
                          width: '36px',
                          height: '36px',
                          background: '#f3f4f6',
                          border: '1px solid #e5e7eb',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '18px',
                          fontWeight: 'bold',
                          color: '#374151'
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    style={{
                      width: '100%',
                      background: addedToCart ? '#28a745' : '#007bff',
                      color: 'white',
                      border: 'none',
                      padding: '16px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '16px',
                      fontWeight: '600',
                      transition: 'background 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    {addedToCart ? (
                      <>
                        <span>✓</span>
                        <span>Added to Cart!</span>
                      </>
                    ) : (
                      <>
                        <span>🛒</span>
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>

                  {addedToCart && (
                    <button
                      onClick={() => navigate('/cart')}
                      style={{
                        width: '100%',
                        background: 'transparent',
                        color: '#007bff',
                        border: '2px solid #007bff',
                        padding: '14px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '16px',
                        fontWeight: '600',
                        marginTop: '12px'
                      }}
                    >
                      View Cart
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
