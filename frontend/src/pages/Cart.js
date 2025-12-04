import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const navigate = useNavigate();
  const { items, totalItems, totalPrice, removeFromCart, updateQuantity, clearCart } = useCart();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  if (items.length === 0) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8f9fa' }}>
        {/* Header */}
        <div style={{
          background: 'white',
          borderBottom: '1px solid #e5e7eb',
          padding: '20px 0',
          marginBottom: '40px'
        }}>
          <div className="container" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h1 style={{ margin: 0, color: '#1f2937', fontSize: '24px', fontWeight: '600' }}>
              🛒 Shopping Cart
            </h1>
            <button
              onClick={() => navigate('/dashboard')}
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
              ← Back to Home
            </button>
          </div>
        </div>

        {/* Empty Cart */}
        <div className="container">
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '60px 30px',
            textAlign: 'center',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>🛒</div>
            <h3 style={{ color: '#1f2937', marginBottom: '10px', fontSize: '24px' }}>Your Cart is Empty</h3>
            <p style={{ color: '#6b7280', marginBottom: '20px', fontSize: '16px' }}>
              Add some products to get started!
            </p>
            <button
              onClick={() => navigate('/dashboard')}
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
              Browse Products
            </button>
          </div>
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
            🛒 Shopping Cart ({totalItems} {totalItems === 1 ? 'item' : 'items'})
          </h1>
          <button
            onClick={() => navigate('/dashboard')}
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
            ← Continue Shopping
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container" style={{ paddingBottom: '40px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '24px'
        }}>
          {/* Cart Items */}
          <div>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              overflow: 'hidden'
            }}>
              {/* Header */}
              <div style={{
                padding: '20px',
                borderBottom: '1px solid #e5e7eb',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <h2 style={{ margin: 0, color: '#1f2937', fontSize: '20px', fontWeight: '600' }}>
                  Cart Items
                </h2>
                <button
                  onClick={clearCart}
                  style={{
                    background: 'transparent',
                    color: '#dc2626',
                    border: 'none',
                    padding: '8px 12px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    borderRadius: '6px',
                    transition: 'background 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#fee2e2';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  Clear All
                </button>
              </div>

              {/* Items List */}
              <div>
                {items.map((item) => (
                  <div
                    key={item._id}
                    style={{
                      padding: '20px',
                      borderBottom: '1px solid #e5e7eb',
                      display: 'flex',
                      gap: '20px'
                    }}
                  >
                    {/* Product Image */}
                    <div
                      onClick={() => navigate(`/product/${item._id}`)}
                      style={{
                        width: '120px',
                        height: '120px',
                        background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '48px',
                        flexShrink: 0,
                        cursor: 'pointer'
                      }}
                    >
                      📦
                    </div>

                    {/* Product Info */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <h3
                        onClick={() => navigate(`/product/${item._id}`)}
                        style={{
                          margin: 0,
                          color: '#1f2937',
                          fontSize: '18px',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        {item.title}
                      </h3>
                      <p style={{
                        margin: 0,
                        color: '#6b7280',
                        fontSize: '14px',
                        lineHeight: '1.5',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {item.description}
                      </p>

                      {item.shippingLocations && item.shippingLocations.length > 0 && (
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>
                          <span style={{ fontWeight: '500' }}>🚚 Ships to:</span>{' '}
                          {item.shippingLocations.slice(0, 2).map((loc, index) => (
                            <span key={index}>
                              {loc.governorate}
                              {index < Math.min(item.shippingLocations.length - 1, 1) ? ', ' : ''}
                            </span>
                          ))}
                          {item.shippingLocations.length > 2 && (
                            <span> +{item.shippingLocations.length - 2} more</span>
                          )}
                        </div>
                      )}

                      <div style={{
                        marginTop: 'auto',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        {/* Quantity Controls */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                            style={{
                              width: '32px',
                              height: '32px',
                              background: '#f3f4f6',
                              border: '1px solid #e5e7eb',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '16px',
                              fontWeight: 'bold',
                              color: '#374151'
                            }}
                          >
                            -
                          </button>
                          <span style={{
                            fontSize: '16px',
                            fontWeight: '600',
                            color: '#1f2937',
                            minWidth: '30px',
                            textAlign: 'center'
                          }}>
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock}
                            style={{
                              width: '32px',
                              height: '32px',
                              background: item.quantity >= item.stock ? '#e5e7eb' : '#f3f4f6',
                              border: '1px solid #e5e7eb',
                              borderRadius: '6px',
                              cursor: item.quantity >= item.stock ? 'not-allowed' : 'pointer',
                              fontSize: '16px',
                              fontWeight: 'bold',
                              color: '#374151'
                            }}
                          >
                            +
                          </button>
                        </div>

                        {/* Price */}
                        <div style={{ textAlign: 'right' }}>
                          <div style={{
                            fontSize: '20px',
                            fontWeight: '600',
                            color: '#1f2937'
                          }}>
                            {formatPrice(item.price * item.quantity)}
                          </div>
                          <div style={{
                            fontSize: '13px',
                            color: '#6b7280'
                          }}>
                            {formatPrice(item.price)} each
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeFromCart(item._id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '20px',
                        color: '#dc2626',
                        padding: '8px',
                        height: 'fit-content'
                      }}
                      title="Remove from cart"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              padding: '24px',
              position: 'sticky',
              top: '100px'
            }}>
              <h2 style={{
                margin: '0 0 20px 0',
                color: '#1f2937',
                fontSize: '20px',
                fontWeight: '600'
              }}>
                Order Summary
              </h2>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                marginBottom: '20px',
                paddingBottom: '20px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '15px'
                }}>
                  <span style={{ color: '#6b7280' }}>Items ({totalItems}):</span>
                  <span style={{ color: '#1f2937', fontWeight: '500' }}>{formatPrice(totalPrice)}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '15px'
                }}>
                  <span style={{ color: '#6b7280' }}>Shipping:</span>
                  <span style={{ color: '#1f2937', fontWeight: '500' }}>Calculated at checkout</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '15px'
                }}>
                  <span style={{ color: '#6b7280' }}>Tax:</span>
                  <span style={{ color: '#1f2937', fontWeight: '500' }}>Calculated at checkout</span>
                </div>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px'
              }}>
                <span style={{
                  fontSize: '18px',
                  fontWeight: '600',
                  color: '#1f2937'
                }}>
                  Subtotal:
                </span>
                <span style={{
                  fontSize: '28px',
                  fontWeight: 'bold',
                  color: '#28a745'
                }}>
                  {formatPrice(totalPrice)}
                </span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                style={{
                  width: '100%',
                  background: '#28a745',
                  color: 'white',
                  border: 'none',
                  padding: '16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  marginBottom: '12px',
                  transition: 'background 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#218838';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#28a745';
                }}
              >
                Proceed to Checkout
              </button>

              <p style={{
                margin: 0,
                fontSize: '13px',
                color: '#6b7280',
                textAlign: 'center'
              }}>
                Secure checkout process
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
