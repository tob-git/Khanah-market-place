import React, { useState, useEffect } from 'react';
import { orderAPI, flagAPI, ratingAPI } from '../services/api';
import OrderComments from './OrderComments';
import FlagModal from './FlagModal';
import FlagDetailsModal from './FlagDetailsModal';

const SellerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showComments, setShowComments] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [commentCounts, setCommentCounts] = useState({});
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [flagData, setFlagData] = useState(null);
  const [flagCounts, setFlagCounts] = useState({});
  const [showFlagDetails, setShowFlagDetails] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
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
      const response = await orderAPI.getSellerOrders();
      const fetchedOrders = response.data.data;
      setOrders(fetchedOrders);

      // Fetch flag counts for all buyers in orders
      await fetchFlagCounts(fetchedOrders);

      // Fetch ratings for all orders
      await fetchOrderRatings(fetchedOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFlagCounts = async (orders) => {
    try {
      const buyerIds = [...new Set(
        orders.map(order => order.buyer?._id).filter(id => id)
      )];
      const counts = {};

      await Promise.all(
        buyerIds.map(async (buyerId) => {
          try {
            const response = await flagAPI.getUserFlagCount(buyerId);
            counts[buyerId] = response.data.count;
          } catch (error) {
            console.error(`Error fetching flag count for buyer ${buyerId}:`, error);
            counts[buyerId] = 0;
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

      await Promise.all(
        orders.map(async (order) => {
          try {
            const response = await ratingAPI.getOrderRatings(order._id);
            ratings[order._id] = {
              averageRating: response.data.averageRating,
              totalRatings: response.data.count
            };
          } catch (error) {
            console.error(`Error fetching ratings for order ${order._id}:`, error);
            ratings[order._id] = { averageRating: 0, totalRatings: 0 };
          }
        })
      );

      setOrderRatings(ratings);
    } catch (error) {
      console.error('Error fetching order ratings:', error);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await orderAPI.updateOrderStatus(orderId, { status: newStatus });
      fetchOrders();
      alert('Order status updated successfully');
    } catch (error) {
      console.error('Error updating status:', error);
      alert(error.response?.data?.message || 'Failed to update order status');
    }
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined || isNaN(price)) {
      return '$0.00';
    }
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

  // Comment handling functions
  const handleShowComments = (orderId) => {
    setSelectedOrderId(orderId);
    setShowComments(true);
  };

  const handleCloseComments = () => {
    setShowComments(false);
    setSelectedOrderId(null);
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

  const handleShowFlagModal = (orderId, buyerId, buyerName) => {
    setFlagData({
      orderId,
      flaggedUserId: buyerId,
      flaggedUserName: buyerName,
      flaggedUserRole: 'buyer'
    });
    setShowFlagModal(true);
  };

  const handleCloseFlagModal = () => {
    setShowFlagModal(false);
    setFlagData(null);
  };

  const handleFlagSuccess = () => {
    setNotification('🚩 Buyer flagged successfully! Our team will review this report.');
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

  const filteredOrders = selectedStatus === 'all' 
    ? orders 
    : orders.filter(order => order.status === selectedStatus);

  const statusCounts = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
        <p style={{ color: '#6b7280' }}>Loading orders...</p>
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
          Orders for your products will appear here
        </p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ margin: 0, color: '#1f2937', fontSize: '24px', fontWeight: '600' }}>
          Orders ({filteredOrders.length})
        </h2>
      </div>

      {/* Status Filter */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '24px',
        overflowX: 'auto',
        padding: '4px 0'
      }}>
        <button
          onClick={() => setSelectedStatus('all')}
          style={{
            padding: '8px 16px',
            background: selectedStatus === 'all' ? '#1f2937' : 'white',
            color: selectedStatus === 'all' ? 'white' : '#6b7280',
            border: '1px solid #e5e7eb',
            borderRadius: '20px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500',
            whiteSpace: 'nowrap'
          }}
        >
          All ({orders.length})
        </button>
        {Object.entries(statusCounts).map(([status, count]) => (
          <button
            key={status}
            onClick={() => setSelectedStatus(status)}
            style={{
              padding: '8px 16px',
              background: selectedStatus === status ? getStatusBgColor(status) : 'white',
              color: selectedStatus === status ? getStatusColor(status) : '#6b7280',
              border: `1px solid ${selectedStatus === status ? getStatusColor(status) : '#e5e7eb'}`,
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '500',
              textTransform: 'capitalize',
              whiteSpace: 'nowrap'
            }}
          >
            {status} ({count})
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filteredOrders.map((order) => (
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
                  <p style={{ margin: 0, color: '#6b7280', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    Customer: {order.buyer?.name} • {formatDate(order.createdAt)}
                    {order.buyer && (
                      <button
                        onClick={() => handleShowFlagDetails(order.buyer._id, order.buyer.name, 'buyer')}
                        style={{
                          background: flagCounts[order.buyer._id] > 0 ? '#fef2f2' : '#f0f9ff',
                          color: flagCounts[order.buyer._id] > 0 ? '#dc2626' : '#0369a1',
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
                        title="View buyer flags"
                      >
                        🚩 {flagCounts[order.buyer._id] || 0}
                      </button>
                    )}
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
                    {orderRatings[order._id] && orderRatings[order._id].totalRatings > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#6b7280' }}>
                        <span>⭐ {orderRatings[order._id].averageRating}</span>
                        <span>({orderRatings[order._id].totalRatings})</span>
                      </div>
                    )}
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
                      <p style={{ margin: 0, color: '#6b7280', fontSize: '13px' }}>
                        Quantity: {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{
                        margin: 0,
                        color: '#1f2937',
                        fontSize: '14px',
                        fontWeight: '600'
                      }}>
                        {formatPrice(item.subtotal)}
                      </p>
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

              {/* Update Status */}
              {order.status !== 'cancelled' && order.status !== 'delivered' && (
                <div style={{
                  padding: '16px',
                  background: '#f0f9ff',
                  borderRadius: '8px',
                  border: '1px solid #bfdbfe'
                }}>
                  <h5 style={{ margin: '0 0 12px 0', color: '#1f2937', fontSize: '14px', fontWeight: '600' }}>
                    Update Order Status
                  </h5>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {order.status === 'pending' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, 'confirmed')}
                        style={{
                          padding: '8px 16px',
                          background: '#60a5fa',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: '500'
                        }}
                      >
                        Confirm Order
                      </button>
                    )}
                    {['confirmed', 'processing'].includes(order.status) && (
                      <>
                        {order.status === 'confirmed' && (
                          <button
                            onClick={() => handleUpdateStatus(order._id, 'processing')}
                            style={{
                              padding: '8px 16px',
                              background: '#8b5cf6',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '13px',
                              fontWeight: '500'
                            }}
                          >
                            Start Processing
                          </button>
                        )}
                        <button
                          onClick={() => handleUpdateStatus(order._id, 'shipped')}
                          style={{
                            padding: '8px 16px',
                            background: '#3b82f6',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: '500'
                          }}
                        >
                          Mark as Shipped
                        </button>
                      </>
                    )}
                    {order.status === 'shipped' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, 'delivered')}
                        style={{
                          padding: '8px 16px',
                          background: '#10b981',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: '500'
                        }}
                      >
                        Mark as Delivered
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Customer Communication */}
              <div style={{
                padding: '16px',
                background: '#f8fafc',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                marginTop: '12px'
              }}>
                <h5 style={{ margin: '0 0 12px 0', color: '#1f2937', fontSize: '14px', fontWeight: '600' }}>
                  Customer Communication
                </h5>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => handleShowComments(order._id)}
                    style={{
                      padding: '10px 20px',
                      background: '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    💬 View Messages
                    {commentCounts[order._id] > 0 && (
                      <span style={{
                        background: '#fbbf24',
                        color: '#1f2937',
                        borderRadius: '50%',
                        width: '24px',
                        height: '24px',
                        fontSize: '12px',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {commentCounts[order._id]}
                      </span>
                    )}
                  </button>
                  {['shipped', 'delivered', 'cancelled'].includes(order.status) && order.buyer && (
                    <button
                      onClick={() => handleShowFlagModal(order._id, order.buyer._id, order.buyer.name)}
                      style={{
                        padding: '10px 20px',
                        background: '#dc2626',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      🚩 Flag Buyer
                    </button>
                  )}
                </div>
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
    </div>
  );
};

export default SellerOrders;
