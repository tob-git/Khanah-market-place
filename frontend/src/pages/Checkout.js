import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { authAPI, orderAPI } from '../services/api';

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, totalItems, totalPrice, clearCart } = useCart();
  const [loading, setLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [processing, setProcessing] = useState(false);

  // Function to get addresses that can ship all products in cart
  const getAvailableAddresses = (allAddresses) => {
    return allAddresses.filter(address => {
      // Check if this address can ship all products in cart
      return items.every(product => {
        // If product has no shipping locations specified, it ships everywhere
        if (!product.shippingLocations || product.shippingLocations.length === 0) {
          return true;
        }
        
        // Check if product's shipping locations include this address
        return product.shippingLocations.some(loc => {
          return loc.governorate === address.governorate && 
                 loc.cities.includes(address.city);
        });
      });
    });
  };

  // Get available addresses based on current cart
  const availableAddresses = getAvailableAddresses(addresses);

  useEffect(() => {
    fetchAddresses();
  }, []);

  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart');
    }
  }, [items, navigate]);

  // Update selected address when available addresses change
  useEffect(() => {
    if (selectedAddress !== null && addresses[selectedAddress]) {
      const currentAddress = addresses[selectedAddress];
      const isCurrentAddressAvailable = availableAddresses.includes(currentAddress);
      
      if (!isCurrentAddressAvailable) {
        // Current selected address is no longer available
        if (availableAddresses.length > 0) {
          // Select first available address
          setSelectedAddress(addresses.indexOf(availableAddresses[0]));
        } else {
          // No addresses available
          setSelectedAddress(null);
        }
      }
    } else if (selectedAddress === null && availableAddresses.length > 0) {
      // No address selected but addresses are available, select first one
      setSelectedAddress(addresses.indexOf(availableAddresses[0]));
    }
  }, [availableAddresses, addresses, selectedAddress]);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getProfile();
      const userAddresses = response.data.data.addresses || [];
      
      // Filter out deactivated addresses
      const activeAddresses = userAddresses.filter(addr => !addr.isDeactivated);
      setAddresses(activeAddresses);
    } catch (error) {
      console.error('Error fetching addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const calculateShipping = () => {
    // Simple shipping calculation
    return 50; // EGP
  };

  const calculateTax = () => {
    // 14% VAT
    return totalPrice * 0.14;
  };

  const calculateTotal = () => {
    return totalPrice + calculateShipping() + calculateTax();
  };

  const handlePlaceOrder = async () => {
    if (selectedAddress === null) {
      alert('Please select a delivery address');
      return;
    }

    if (!paymentMethod) {
      alert('Please select a payment method');
      return;
    }

    setProcessing(true);

    try {
      const orderData = {
        items: items.map(item => ({
          productId: item._id,
          quantity: item.quantity,
          price: item.price
        })),
        deliveryAddress: addresses[selectedAddress],
        paymentMethod,
        subtotal: totalPrice,
        shippingCost: calculateShipping(),
        taxAmount: calculateTax(),
        totalAmount: calculateTotal()
      };

      await orderAPI.createOrder(orderData);

      clearCart();
      alert('Order placed successfully! 🎉');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error placing order:', error);
      alert(error.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '48px' }}>⏳</div>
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
        marginBottom: '40px'
      }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h1 style={{ margin: 0, color: '#1f2937', fontSize: '24px', fontWeight: '600' }}>
            🛍️ Checkout
          </h1>
          <button
            onClick={() => navigate('/cart')}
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
            ← Back to Cart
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
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Delivery Address */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px'
              }}>
                <h2 style={{ margin: 0, color: '#1f2937', fontSize: '18px', fontWeight: '600' }}>
                  Delivery Address
                </h2>
                <button
                  onClick={() => navigate('/profile')}
                  style={{
                    background: 'transparent',
                    color: '#007bff',
                    border: 'none',
                    padding: '8px 12px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    textDecoration: 'underline'
                  }}
                >
                  Manage Addresses
                </button>
              </div>

              {addresses.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  background: '#f9fafb',
                  borderRadius: '8px'
                }}>
                  <div style={{ fontSize: '48px', marginBottom: '12px' }}>📍</div>
                  <p style={{ color: '#6b7280', marginBottom: '16px' }}>No addresses saved</p>
                  <button
                    onClick={() => navigate('/profile')}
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
                    Add Address
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {availableAddresses.length === 0 && addresses.length > 0 && (
                    <div style={{
                      padding: '16px',
                      background: '#fff3cd',
                      border: '1px solid #ffeaa7',
                      borderRadius: '8px',
                      color: '#856404',
                      textAlign: 'center',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}>
                      ⚠️ None of your saved addresses can receive all items in your cart. 
                      Please add a new address or contact sellers for shipping options.
                    </div>
                  )}

                  {addresses.length === 0 && (
                    <div style={{
                      padding: '16px',
                      background: '#f8d7da',
                      border: '1px solid #f5c6cb',
                      borderRadius: '8px',
                      color: '#721c24',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '48px', marginBottom: '10px' }}>📍</div>
                      <h4 style={{ margin: '0 0 8px 0', color: '#721c24' }}>No Addresses Found</h4>
                      <p style={{ margin: 0, fontSize: '14px' }}>
                        Please add a delivery address to continue with your order.
                      </p>
                    </div>
                  )}

                  {addresses.map((address, index) => {
                    const isAvailable = availableAddresses.includes(address);
                    const isSelected = selectedAddress === index;
                    
                    return (
                      <label
                        key={index}
                        style={{
                          display: 'block',
                          padding: '16px',
                          background: isSelected ? '#f0f9ff' : '#f9fafb',
                          border: isSelected ? '2px solid #007bff' : '1px solid #e5e7eb',
                          borderRadius: '8px',
                          cursor: isAvailable ? 'pointer' : 'not-allowed',
                          transition: 'all 0.2s ease',
                          opacity: isAvailable ? 1 : 0.5
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                          <input
                            type="radio"
                            name="address"
                            checked={isSelected}
                            onChange={() => isAvailable && setSelectedAddress(index)}
                            disabled={!isAvailable}
                            style={{
                              marginTop: '4px',
                              width: '18px',
                              height: '18px',
                              cursor: isAvailable ? 'pointer' : 'not-allowed'
                            }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              marginBottom: '8px'
                            }}>
                              <h4 style={{
                                margin: 0,
                                color: '#1f2937',
                                fontSize: '15px',
                                fontWeight: '600'
                              }}>
                                {address.label || 'Address'}
                              </h4>
                              {address.isDefault && (
                                <span style={{
                                  background: '#007bff',
                                  color: 'white',
                                  padding: '2px 8px',
                                  borderRadius: '10px',
                                  fontSize: '11px',
                                  fontWeight: '600'
                                }}>
                                  Default
                                </span>
                              )}
                              {!isAvailable && (
                                <span style={{
                                  background: '#dc3545',
                                  color: 'white',
                                  padding: '2px 8px',
                                  borderRadius: '10px',
                                  fontSize: '11px',
                                  fontWeight: '600'
                                }}>
                                  🚫 Cannot Ship Here
                                </span>
                              )}
                            </div>
                          <p style={{ margin: '0 0 4px 0', color: '#374151', fontSize: '14px' }}>
                            <strong>{address.fullName}</strong> • {address.phone}
                          </p>
                          <p style={{ margin: 0, color: '#6b7280', fontSize: '13px', lineHeight: '1.5' }}>
                            {address.street}
                            {address.building && `, Building ${address.building}`}
                            {address.floor && `, Floor ${address.floor}`}
                            {address.apartment && `, Apt ${address.apartment}`}
                            <br />
                            {address.city}, {address.governorate}
                          </p>
                        </div>
                      </div>
                    </label>
                  );
                  })}
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb'
            }}>
              <h2 style={{ margin: '0 0 20px 0', color: '#1f2937', fontSize: '18px', fontWeight: '600' }}>
                Payment Method
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '16px',
                    background: paymentMethod === 'cash' ? '#f0f9ff' : '#f9fafb',
                    border: paymentMethod === 'cash' ? '2px solid #007bff' : '1px solid #e5e7eb',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="cash"
                    checked={paymentMethod === 'cash'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    style={{
                      marginRight: '12px',
                      width: '18px',
                      height: '18px',
                      cursor: 'pointer'
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{
                      color: '#1f2937',
                      fontSize: '15px',
                      fontWeight: '600',
                      marginBottom: '4px'
                    }}>
                      💵 Cash on Delivery
                    </div>
                    <div style={{ color: '#6b7280', fontSize: '13px' }}>
                      Pay with cash when your order arrives
                    </div>
                  </div>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '16px',
                    background: paymentMethod === 'card' ? '#f0f9ff' : '#f9fafb',
                    border: paymentMethod === 'card' ? '2px solid #007bff' : '1px solid #e5e7eb',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    style={{
                      marginRight: '12px',
                      width: '18px',
                      height: '18px',
                      cursor: 'pointer'
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{
                      color: '#1f2937',
                      fontSize: '15px',
                      fontWeight: '600',
                      marginBottom: '4px'
                    }}>
                      💳 Credit/Debit Card
                    </div>
                    <div style={{ color: '#6b7280', fontSize: '13px' }}>
                      Pay securely with your card
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Order Items */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb'
            }}>
              <h2 style={{ margin: '0 0 20px 0', color: '#1f2937', fontSize: '18px', fontWeight: '600' }}>
                Order Items ({totalItems})
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {items.map((item) => (
                  <div
                    key={item._id}
                    style={{
                      display: 'flex',
                      gap: '16px',
                      paddingBottom: '16px',
                      borderBottom: '1px solid #e5e7eb'
                    }}
                  >
                    <div style={{
                      width: '80px',
                      height: '80px',
                      background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '32px',
                      flexShrink: 0
                    }}>
                      📦
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <h4 style={{
                        margin: 0,
                        color: '#1f2937',
                        fontSize: '15px',
                        fontWeight: '600'
                      }}>
                        {item.title}
                      </h4>
                      <p style={{ margin: 0, color: '#6b7280', fontSize: '13px' }}>
                        Quantity: {item.quantity}
                      </p>
                      <p style={{ margin: 0, color: '#1f2937', fontSize: '14px', fontWeight: '600' }}>
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb',
              position: 'sticky',
              top: '20px'
            }}>
              <h2 style={{ margin: '0 0 20px 0', color: '#1f2937', fontSize: '18px', fontWeight: '600' }}>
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
                  fontSize: '14px'
                }}>
                  <span style={{ color: '#6b7280' }}>Subtotal ({totalItems} items):</span>
                  <span style={{ color: '#1f2937', fontWeight: '500' }}>{formatPrice(totalPrice)}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '14px'
                }}>
                  <span style={{ color: '#6b7280' }}>Shipping:</span>
                  <span style={{ color: '#1f2937', fontWeight: '500' }}>{formatPrice(calculateShipping())}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '14px'
                }}>
                  <span style={{ color: '#6b7280' }}>Tax (14%):</span>
                  <span style={{ color: '#1f2937', fontWeight: '500' }}>{formatPrice(calculateTax())}</span>
                </div>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
                paddingBottom: '20px',
                borderBottom: '2px solid #e5e7eb'
              }}>
                <span style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#1f2937'
                }}>
                  Total:
                </span>
                <span style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: '#28a745'
                }}>
                  {formatPrice(calculateTotal())}
                </span>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={processing || selectedAddress === null || availableAddresses.length === 0}
                style={{
                  width: '100%',
                  background: processing || selectedAddress === null || availableAddresses.length === 0 ? '#6c757d' : '#28a745',
                  color: 'white',
                  border: 'none',
                  padding: '16px',
                  borderRadius: '8px',
                  cursor: processing || selectedAddress === null || availableAddresses.length === 0 ? 'not-allowed' : 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  marginBottom: '12px',
                  transition: 'background 0.3s ease',
                  opacity: processing || selectedAddress === null || availableAddresses.length === 0 ? 0.6 : 1
                }}
              >
                {processing ? 'Processing...' : 'Place Order'}
              </button>

              <p style={{
                margin: 0,
                fontSize: '12px',
                color: '#6b7280',
                textAlign: 'center',
                lineHeight: '1.5'
              }}>
                By placing this order, you agree to our terms and conditions
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
