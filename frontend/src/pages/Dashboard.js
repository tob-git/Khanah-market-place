import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ProductList from '../components/ProductList';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');

  const handleLogout = () => {
    logout();
  };

  const formatMemberDate = (dateString) => {
    if (!dateString) return 'Not available';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Not available';
      
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Not available';
    }
  };

  // Define features based on user role
  const sellerFeatures = [
    { 
      title: 'List Items', 
      icon: '📦', 
      description: 'Add new products with delivery estimates', 
      status: 'available',
      onClick: () => setCurrentView('products')
    },
    { title: 'Manage Categories', icon: '🏷️', description: 'Organize products into categories', status: 'coming-soon' },
    { title: 'View Orders', icon: '📋', description: 'See incoming orders from buyers', status: 'coming-soon' },
    { title: 'Order Management', icon: '🔄', description: 'Update order status and tracking', status: 'coming-soon' },
    { title: 'Buyer Management', icon: '🚩', description: 'Flag problematic buyers', status: 'coming-soon' },
    { title: 'Analytics', icon: '📊', description: 'View sales and performance metrics', status: 'coming-soon' }
  ];

  const buyerFeatures = [
    { title: 'Browse Catalog', icon: '🛍️', description: 'Explore all available products', status: 'available' },
    { title: 'Search Products', icon: '🔍', description: 'Find specific items quickly', status: 'available' },
    { title: 'Categories', icon: '📂', description: 'Browse products by category', status: 'available' },
    { title: 'My Orders', icon: '📦', description: 'Track your order history', status: 'available' },
    { title: 'Reviews & Ratings', icon: '⭐', description: 'Rate and review purchases', status: 'available' },
    { title: 'Seller Reports', icon: '🚩', description: 'Report seller issues', status: 'available' }
  ];

  const currentFeatures = user?.role === 'seller' ? sellerFeatures : buyerFeatures;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      {/* Header */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '20px 0'
      }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div>
              <h1 
                style={{ 
                  margin: 0, 
                  color: '#333', 
                  fontSize: '28px',
                  cursor: 'pointer'
                }}
                onClick={() => setCurrentView('dashboard')}
              >
                {user?.role === 'seller' ? '🏪 Seller Dashboard' : '🛍️ Marketplace'}
              </h1>
              <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '16px' }}>
                Welcome back, <strong>{user?.name}</strong>!
              </p>
            </div>
            {user?.role === 'seller' && (
              <nav style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <button
                  onClick={() => setCurrentView('dashboard')}
                  style={{
                    background: currentView === 'dashboard' ? '#007bff' : 'transparent',
                    color: currentView === 'dashboard' ? 'white' : '#666',
                    border: '1px solid #007bff',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    transition: 'all 0.3s ease'
                  }}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setCurrentView('products')}
                  style={{
                    background: currentView === 'products' ? '#007bff' : 'transparent',
                    color: currentView === 'products' ? 'white' : '#666',
                    border: '1px solid #007bff',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    transition: 'all 0.3s ease'
                  }}
                >
                  📦 My Products
                </button>
              </nav>
            )}
          </div>
          <button 
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ padding: '10px 20px', fontSize: '14px' }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
        
        {currentView === 'products' && user?.role === 'seller' ? (
          <ProductList />
        ) : (
          <>
        
        
        {/* Profile Card */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderRadius: '15px',
          padding: '30px',
          marginBottom: '30px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              marginRight: '20px'
            }}>
              {user?.role === 'seller' ? '🏪' : '👤'}
            </div>
            <div>
              <h2 style={{ margin: 0, color: '#333', fontSize: '24px' }}>{user?.name}</h2>
              <p style={{ margin: '5px 0', color: '#666', fontSize: '16px' }}>
                {user?.role === 'seller' ? 'Seller Account' : 'Customer Account'}
              </p>
            </div>
          </div>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '20px',
            marginTop: '20px'
          }}>
            <div>
              <p style={{ color: '#888', fontSize: '14px', margin: '0 0 5px 0' }}>Email</p>
              <p style={{ color: '#333', fontSize: '16px', margin: 0 }}>{user?.email}</p>
            </div>
            <div>
              <p style={{ color: '#888', fontSize: '14px', margin: '0 0 5px 0' }}>Account Type</p>
              <p style={{ color: '#333', fontSize: '16px', margin: 0, textTransform: 'capitalize' }}>
                {user?.role === 'seller' ? 'Seller/Vendor' : 'Customer/Buyer'}
              </p>
            </div>
            <div>
              <p style={{ color: '#888', fontSize: '14px', margin: '0 0 5px 0' }}>Member Since</p>
              <p style={{ color: '#333', fontSize: '16px', margin: 0 }}>{formatMemberDate(user?.createdAt)}</p>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          {currentFeatures.map((feature, index) => (
            <div
              key={index}
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                borderRadius: '15px',
                padding: '25px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                cursor: feature.status === 'available' ? 'pointer' : 'not-allowed',
                opacity: feature.status === 'coming-soon' ? 0.6 : 1,
                transition: 'all 0.3s ease',
                position: 'relative'
              }}
              onClick={feature.onClick}
              onMouseEnter={(e) => {
                if (feature.status === 'available') {
                  e.target.style.transform = 'translateY(-5px)';
                  e.target.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.15)';
                }
              }}
              onMouseLeave={(e) => {
                if (feature.status === 'available') {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1)';
                }
              }}
            >
              {feature.status === 'coming-soon' && (
                <div style={{
                  position: 'absolute',
                  top: '15px',
                  right: '15px',
                  background: '#ffc107',
                  color: '#333',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  Coming Soon
                </div>
              )}
              
              <div style={{ fontSize: '32px', marginBottom: '15px' }}>
                {feature.icon}
              </div>
              
              <h3 style={{ 
                margin: '0 0 10px 0', 
                color: '#333', 
                fontSize: '18px',
                fontWeight: '600'
              }}>
                {feature.title}
              </h3>
              
              <p style={{ 
                margin: 0, 
                color: '#666', 
                fontSize: '14px',
                lineHeight: '1.5'
              }}>
                {feature.description}
              </p>

              {feature.status === 'available' && (
                <div style={{
                  marginTop: '15px',
                  padding: '8px 0',
                  borderTop: '1px solid #eee'
                }}>
                  <span style={{
                    color: '#007bff',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}>
                    Click to access →
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Quick Stats */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderRadius: '15px',
          padding: '30px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          <h3 style={{ margin: '0 0 20px 0', color: '#333', fontSize: '20px' }}>
            {user?.role === 'seller' ? '📊 Your Business Overview' : '🎯 Your Activity'}
          </h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '20px'
          }}>
            {user?.role === 'seller' ? (
              <>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', color: '#28a745', fontWeight: 'bold' }}>0</div>
                  <div style={{ fontSize: '14px', color: '#666' }}>Products Listed</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', color: '#007bff', fontWeight: 'bold' }}>0</div>
                  <div style={{ fontSize: '14px', color: '#666' }}>Pending Orders</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', color: '#ffc107', fontWeight: 'bold' }}>$0</div>
                  <div style={{ fontSize: '14px', color: '#666' }}>Monthly Revenue</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', color: '#17a2b8', fontWeight: 'bold' }}>⭐ N/A</div>
                  <div style={{ fontSize: '14px', color: '#666' }}>Average Rating</div>
                </div>
              </>
            ) : (
              <>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', color: '#28a745', fontWeight: 'bold' }}>0</div>
                  <div style={{ fontSize: '14px', color: '#666' }}>Orders Placed</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', color: '#007bff', fontWeight: 'bold' }}>0</div>
                  <div style={{ fontSize: '14px', color: '#666' }}>Items in Cart</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', color: '#ffc107', fontWeight: 'bold' }}>0</div>
                  <div style={{ fontSize: '14px', color: '#666' }}>Wishlist Items</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', color: '#17a2b8', fontWeight: 'bold' }}>0</div>
                  <div style={{ fontSize: '14px', color: '#666' }}>Reviews Written</div>
                </div>
              </>
            )}
          </div>

          <div style={{
            marginTop: '25px',
            padding: '20px',
            background: 'rgba(102, 126, 234, 0.1)',
            borderRadius: '10px',
            border: '1px solid rgba(102, 126, 234, 0.2)'
          }}>
            <p style={{ margin: '0 0 10px 0', color: '#333', fontWeight: '500' }}>
              🎉 Welcome to your marketplace dashboard!
            </p>
            <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
              {user?.role === 'seller' 
                ? 'Start by listing your first product to begin selling on our platform.'
                : 'Explore our catalog to discover amazing products from verified sellers.'
              }
            </p>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;