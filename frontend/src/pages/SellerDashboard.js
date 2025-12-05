import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProductList from '../components/ProductList';
import SellerOrders from '../components/SellerOrders';
import ServiceAreasManager from '../components/ServiceAreasManager';
import iconImage from '../assets/icon.png';

const SellerDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [currentView, setCurrentView] = useState('products');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--kh-gray-50)' }}>
      {/* Header */}
      <header className="header">
        <div className="container header-content">
          {/* Logo/Brand */}
          <div 
            className="brand"
            style={{ cursor: 'pointer' }}
            onClick={() => setCurrentView('products')}
          >
            <span className="mark" style={{ background: 'transparent' }}>
              <img 
                src={iconImage} 
                alt="Khanah" 
                style={{
                  width: '28px',
                  height: '28px',
                  objectFit: 'contain'
                }}
              />
            </span>
            <span>KHANAH</span>
          </div>

          {/* Navigation */}
          <nav style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '24px' 
          }}>
            <button
              onClick={() => setCurrentView('products')}
              style={{
                background: 'transparent',
                color: currentView === 'products' ? '#1f2937' : '#6b7280',
                border: 'none',
                padding: '8px 16px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: currentView === 'products' ? '600' : '400',
                transition: 'color 0.2s ease',
                borderBottom: currentView === 'products' ? '2px solid #1f2937' : '2px solid transparent'
              }}
            >
              My Products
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
                transition: 'color 0.2s ease',
                borderBottom: currentView === 'orders' ? '2px solid #1f2937' : '2px solid transparent'
              }}
            >
              Orders
            </button>


            <button
              onClick={() => setCurrentView('serviceAreas')}
              style={{
                background: 'transparent',
                color: currentView === 'serviceAreas' ? '#1f2937' : '#6b7280',
                border: 'none',
                padding: '8px 16px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: currentView === 'serviceAreas' ? '600' : '400',
                transition: 'color 0.2s ease',
                borderBottom: currentView === 'serviceAreas' ? '2px solid #1f2937' : '2px solid transparent'
              }}
            >
              Service Areas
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
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#9ca3af';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e5e7eb';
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
                        alert('Settings feature coming soon!');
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
                      <span style={{ fontSize: '18px' }}>⚙️</span>
                      <span>Settings</span>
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
        {currentView === 'products' && (
          <ProductList />
        )}
        
        {currentView === 'orders' && (
          <SellerOrders />
        )}

        {currentView === 'serviceAreas' && (
          <ServiceAreasManager />
        )}
      </main>
    </div>
  );
};

export default SellerDashboard;
