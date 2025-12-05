import React, { useState, useEffect } from 'react';
import { orderAPI, flagAPI, ratingAPI } from '../services/api';
import OrderComments from './OrderComments';
import FlagModal from './FlagModal';
import FlagDetailsModal from './FlagDetailsModal';
import RatingModal from './RatingModal';

const BuyerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showComments, setShowComments] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [commentCounts, setCommentCounts] = useState({});
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [flagData, setFlagData] = useState(null);
  const [flagCounts, setFlagCounts] = useState({});
  const [showFlagDetails, setShowFlagDetails] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingData, setRatingData] = useState(null);
  const [orderRatings, setOrderRatings] = useState({});
  const [notification, setNotification] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (orders.length > 0) {
      fetchCommentCounts();
    }
  }, [orders]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getBuyerOrders();
      const fetchedOrders = response.data.data;
      setOrders(fetchedOrders);

      // Fetch flag counts for all sellers in orders
      await fetchFlagCounts(fetchedOrders);

      // Fetch ratings for all orders
      await fetchOrderRatings(fetchedOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      if (error.response?.status === 403 || error.response?.status === 401) {
        // Session expired or unauthorized
        alert('Your session has expired. Please log in again.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchFlagCounts = async (orders) => {
    try {
      const sellerIds = [...new Set(
        orders.flatMap(order => 
          order.items.map(item => item.seller?._id).filter(id => id)
        )
      )];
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

  const fetchOrderRatings = async (orders) => {
    try {
      const ratings = {};
      const userStr = localStorage.getItem('user');
      
      if (!userStr) {
        console.warn('No user found in localStorage - user may need to log in again');
        // Initialize empty ratings for all products
        orders.forEach(order => {
          const orderRatingData = {};
          order.items.forEach(item => {
            orderRatingData[item.product._id] = { hasUserRating: false, userRating: null };
          });
          ratings[order._id] = orderRatingData;
        });
        setOrderRatings(ratings);
        return;
      }

      const user = JSON.parse(userStr);
      
      if (!user._id) {
        console.error('User ID not found in localStorage');
        return;
      }

      await Promise.all(
        orders.map(async (order) => {
          try {
            const response = await ratingAPI.getOrderRatings(order._id);
            const orderRatingData = {};

            // Group ratings by product
            order.items.forEach(item => {
              const productRating = response.data.data.find(rating =>
                rating.product && rating.product._id === item.product._id &&
                rating.buyer && rating.buyer._id === user._id
              );
              orderRatingData[item.product._id] = {
                hasUserRating: !!productRating,
                userRating: productRating ? productRating.rating : null
              };
            });

            ratings[order._id] = orderRatingData;
          } catch (error) {
            console.error(`Error fetching ratings for order ${order._id}:`, error);
            // Initialize empty ratings for all products in the order
            const orderRatingData = {};
            order.items.forEach(item => {
              orderRatingData[item.product._id] = { hasUserRating: false, userRating: null };
            });
            ratings[order._id] = orderRatingData;
          }
        })
      );

      setOrderRatings(ratings);
    } catch (error) {
      console.error('Error fetching order ratings:', error);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    try {
      await orderAPI.cancelOrder(orderId);
      fetchOrders();
      alert('Order cancelled successfully');
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert(error.response?.data?.message || 'Failed to cancel order');
    }
  };

  const handleShowComments = (orderId) => {
    setSelectedOrderId(orderId);
    setShowComments(true);
  };

  const handleCloseComments = () => {
    setShowComments(false);
    setSelectedOrderId(null);
  };

  const handleShowFlagModal = (orderId, sellerId, sellerName) => {
    setFlagData({
      orderId,
      flaggedUserId: sellerId,
      flaggedUserName: sellerName,
      flaggedUserRole: 'seller'
    });
    setShowFlagModal(true);
  };

  const handleCloseFlagModal = () => {
    setShowFlagModal(false);
    setFlagData(null);
  };

  const handleFlagSuccess = () => {
    setNotification('🚩 Seller flagged successfully!');
    setTimeout(() => setNotification(''), 5000);
  };

  const handleShowFlagDetails = (userId, userName, userRole) => {
    setSelectedUser({ id: userId, name: userName, role: userRole });
    setShowFlagDetails(true);
  };

  const handleCloseFlagDetails = () => {
    setShowFlagDetails(false);
    setSelectedUser(null);
  };

  const handleShowRatingModal = (orderId, productId, productName, sellerName) => {
    setRatingData({
      orderId,
      productId,
      productName,
      sellerName,
      existingRating: orderRatings[orderId]?.[productId]?.userRating || null
    });
    setShowRatingModal(true);
  };

  const handleCloseRatingModal = () => {
    setShowRatingModal(false);
    setRatingData(null);
  };

  const handleRatingSuccess = (action = 'submitted') => {
    setNotification(`⭐ Rating ${action} successfully!`);
    setTimeout(() => setNotification(''), 5000);
    // Refresh orders to update rating display
    fetchOrders();
  };

  const handleCommentAdded = () => {
    // Refresh comment count for the selected order
    if (selectedOrderId) {
      setCommentCounts(prev => ({
        ...prev,
        [selectedOrderId]: (prev[selectedOrderId] || 0) + 1
      }));
      
      // Show success notification
      setNotification('Comment added successfully! 💬');
      setTimeout(() => setNotification(''), 3000);
    }
  };

  const fetchCommentCounts = async () => {
    try {
      const token = localStorage.getItem('token');
      const promises = orders.map(async (order) => {
        try {
          const response = await fetch(`/api/comments/order/${order._id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const data = await response.json();
          return { orderId: order._id, count: data.success ? data.data.length : 0 };
        } catch (err) {
          return { orderId: order._id, count: 0 };
        }
      });

      const results = await Promise.all(promises);
      const counts = {};
      results.forEach(({ orderId, count }) => {
        counts[orderId] = count;
      });
      setCommentCounts(counts);
    } catch (error) {
      console.error('Error fetching comment counts:', error);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#fbbf24',
      confirmed: '#60a5fa',
      processing: '#8b5cf6',
      shipped: '#3b82f6',
      delivered: '#10b981',
      cancelled: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusBgColor = (status) => {
    const colors = {
      pending: '#fef3c7',
      confirmed: '#dbeafe',
      processing: '#ede9fe',
      shipped: '#dbeafe',
      delivered: '#d1fae5',
      cancelled: '#fee2e2'
    };
    return colors[status] || '#f3f4f6';
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
        <p style={{ color: '#6b7280' }}>Loading your orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '60px 30px',
        textAlign: 'center',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{ fontSize: '64px', marginBottom: '20px' }}>📦</div>
        <h3 style={{ color: '#1f2937', marginBottom: '10px', fontSize: '20px', fontWeight: '600' }}>
          No Orders Yet
        </h3>
        <p style={{ color: '#6b7280', margin: 0, fontSize: '15px' }}>
          Start shopping to see your orders here!
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ margin: '0 0 24px 0', color: '#1f2937', fontSize: '24px', fontWeight: '600' }}>
        My Orders ({orders.length})
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {orders.map((order) => (
          <div
            key={order._id}
            style={{
              background: 'white',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              overflow: 'hidden'
            }}
          >
            {/* Order Header */}
            <div style={{
              padding: '20px',
              background: '#f9fafb',
              borderBottom: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', color: '#1f2937', fontSize: '16px', fontWeight: '600' }}>
                    Order #{order.orderNumber}
                  </h4>
                  <p style={{ margin: 0, color: '#6b7280', fontSize: '13px' }}>
                    Placed on {formatDate(order.createdAt)}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    <span style={{
                      padding: '6px 12px',
                      background: getStatusBgColor(order.status),
                      color: getStatusColor(order.status),
                      borderRadius: '16px',
                      fontSize: '13px',
                      fontWeight: '600',
                      textTransform: 'capitalize'
                    }}>
                      {order.status}
                    </span>
                    {orderRatings[order._id] && (() => {
                      const orderRatingData = orderRatings[order._id];
                      const productRatings = Object.values(orderRatingData);
                      const totalRatings = productRatings.filter(r => r.hasUserRating).length;
                      const averageRating = totalRatings > 0
                        ? productRatings.reduce((sum, r) => sum + (r.userRating || 0), 0) / totalRatings
                        : 0;

                      return totalRatings > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#6b7280' }}>
                          <span>⭐ {averageRating.toFixed(1)}</span>
                          <span>({totalRatings})</span>
                        </div>
                      ) : null;
                    })()}
                  </div>
                  <span style={{
                    fontSize: '18px',
                    fontWeight: '700',
                    color: '#1f2937'
                  }}>
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div style={{ padding: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                {order.items.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      gap: '16px',
                      padding: '12px',
                      background: '#f9fafb',
                      borderRadius: '8px'
                    }}
                  >
                    <div style={{
                      width: '60px',
                      height: '60px',
                      background: 'linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%)',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '24px',
                      flexShrink: 0
                    }}>
                      📦
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h5 style={{
                        margin: '0 0 4px 0',
                        color: '#1f2937',
                        fontSize: '14px',
                        fontWeight: '600',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {item.productName}
                      </h5>
                      <p style={{ margin: '0 0 4px 0', color: '#6b7280', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Seller: {item.seller?.name || 'Unknown Seller'}
                        {item.seller && (
                          <button
                            onClick={() => handleShowFlagDetails(item.seller._id, item.seller.name, 'seller')}
                            style={{
                              background: flagCounts[item.seller._id] > 0 ? '#fef2f2' : '#f0f9ff',
                              color: flagCounts[item.seller._id] > 0 ? '#dc2626' : '#0369a1',
                              border: 'none',
                              padding: '1px 4px',
                              borderRadius: '8px',
                              fontSize: '10px',
                              fontWeight: '600',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '2px'
                            }}
                            title="View seller flags"
                          >
                            🚩 {flagCounts[item.seller._id] || 0}
                          </button>
                        )}
                      </p>
                      <p style={{ margin: 0, color: '#6b7280', fontSize: '13px' }}>
                        Quantity: {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                      <p style={{
                        margin: 0,
                        color: '#1f2937',
                        fontSize: '14px',
                        fontWeight: '600'
                      }}>
                        {formatPrice(item.subtotal)}
                      </p>
                      {order.status !== 'pending' && item.seller && (
                        <button
                          onClick={() => handleShowFlagModal(order._id, item.seller._id, item.seller.name)}
                          style={{
                            background: '#dc2626',
                            color: 'white',
                            border: 'none',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: '500'
                          }}
                          title="Flag this seller"
                        >
                          🚩 Flag Seller
                        </button>
                      )}
                      {order.status === 'delivered' && item.seller && (
                        <button
                          onClick={() => handleShowRatingModal(order._id, item.product._id, item.productName, item.seller.name)}
                          style={{
                            background: orderRatings[order._id]?.[item.product._id]?.hasUserRating ? '#fbbf24' : '#10b981',
                            color: 'white',
                            border: 'none',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: '500'
                          }}
                          title={orderRatings[order._id]?.[item.product._id]?.hasUserRating ? 'Edit rating' : 'Rate this product'}
                        >
                          {orderRatings[order._id]?.[item.product._id]?.hasUserRating ? '⭐ Edit' : '⭐ Rate'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery Address */}
              <div style={{
                padding: '16px',
                background: '#f9fafb',
                borderRadius: '8px',
                marginBottom: '16px'
              }}>
                <h5 style={{ margin: '0 0 8px 0', color: '#1f2937', fontSize: '14px', fontWeight: '600' }}>
                  📍 Delivery Address
                </h5>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '13px', lineHeight: '1.6' }}>
                  <strong>{order.deliveryAddress.fullName}</strong> • {order.deliveryAddress.phone}
                  <br />
                  {order.deliveryAddress.street}
                  {order.deliveryAddress.building && `, Building ${order.deliveryAddress.building}`}
                  {order.deliveryAddress.floor && `, Floor ${order.deliveryAddress.floor}`}
                  {order.deliveryAddress.apartment && `, Apt ${order.deliveryAddress.apartment}`}
                  <br />
                  {order.deliveryAddress.city}, {order.deliveryAddress.governorate}
                </p>
              </div>

              {/* Order Summary */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                background: '#f9fafb',
                borderRadius: '8px'
              }}>
                <div style={{ fontSize: '13px', color: '#6b7280' }}>
                  <div>Subtotal: {formatPrice(order.subtotal)}</div>
                  <div>Shipping: {formatPrice(order.shippingCost)}</div>
                  <div>Tax: {formatPrice(order.taxAmount)}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Total</div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#28a745' }}>
                    {formatPrice(order.totalAmount)}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div style={{ marginTop: '16px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                {/* Comments button - always available */}
                <button
                  onClick={() => handleShowComments(order._id)}
                  style={{
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  💬 Comments
                  {commentCounts[order._id] > 0 && (
                    <span style={{
                      background: '#fbbf24',
                      color: '#1f2937',
                      borderRadius: '50%',
                      width: '20px',
                      height: '20px',
                      fontSize: '11px',
                      fontWeight: '700',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginLeft: '4px'
                    }}>
                      {commentCounts[order._id]}
                    </span>
                  )}
                </button>
                
                {/* Cancel button - only for pending/confirmed orders */}
                {['pending', 'confirmed'].includes(order.status) && (
                  <button
                    onClick={() => handleCancelOrder(order._id)}
                    style={{
                      background: '#dc2626',
                      color: 'white',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                  >
                    Cancel Order
                  </button>
                )}


              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Success Notification */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#10b981',
          color: 'white',
          padding: '12px 20px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 1000,
          fontSize: '14px',
          fontWeight: '500'
        }}>
          {notification}
        </div>
      )}

      {/* Comments Modal */}
      {showComments && selectedOrderId && (
        <OrderComments
          orderId={selectedOrderId}
          onClose={handleCloseComments}
          onCommentAdded={handleCommentAdded}
        />
      )}

      {/* Flag Modal */}
      {showFlagModal && flagData && (
        <FlagModal
          isOpen={showFlagModal}
          onClose={handleCloseFlagModal}
          orderId={flagData.orderId}
          flaggedUserId={flagData.flaggedUserId}
          flaggedUserName={flagData.flaggedUserName}
          flaggedUserRole={flagData.flaggedUserRole}
          onFlagSuccess={handleFlagSuccess}
        />
      )}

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

      {/* Rating Modal */}
      {showRatingModal && ratingData && (
        <RatingModal
          isOpen={showRatingModal}
          onClose={handleCloseRatingModal}
          orderId={ratingData.orderId}
          productId={ratingData.productId}
          productName={ratingData.productName}
          sellerName={ratingData.sellerName}
          onRatingSuccess={handleRatingSuccess}
          existingRating={ratingData.existingRating}
        />
      )}
    </div>
  );
};

export default BuyerOrders;
