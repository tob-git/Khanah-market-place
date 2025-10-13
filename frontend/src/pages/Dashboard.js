import React from 'react';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, logout } = useAuth();

  // Debug: Check what user data we're receiving
  React.useEffect(() => {
    if (user) {
      console.log('User data in dashboard:', user);
      console.log('CreatedAt value:', user.createdAt);
      console.log('CreatedAt type:', typeof user.createdAt);
    }
  }, [user]);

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
      console.log('Date formatting error:', error);
      return 'Not available';
    }
  };

  return (
    <div className="container" style={{ paddingTop: '20px' }}>
      <header style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '30px',
        padding: '20px',
        backgroundColor: 'white',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <div>
          <h1>Welcome to Marketplace Dashboard</h1>
          <p style={{ color: '#666', margin: '5px 0 0 0' }}>
            Hello, {user?.name}! ({user?.role})
          </p>
        </div>
        <button 
          onClick={handleLogout}
          className="btn btn-secondary"
        >
          Logout
        </button>
      </header>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h3>User Profile</h3>
          <div style={{ marginTop: '15px' }}>
            <p><strong>Name:</strong> {user?.name}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Role:</strong> {user?.role}</p>
            <p><strong>Member Since:</strong> {formatMemberDate(user?.createdAt)}</p>
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h3>Quick Actions</h3>
          <div style={{ marginTop: '15px' }}>
            {user?.role === 'seller' ? (
              <>
                <button className="btn btn-primary" style={{ marginRight: '10px', marginBottom: '10px' }}>
                  Add Product
                </button>
                <button className="btn btn-secondary" style={{ marginBottom: '10px' }}>
                  Manage Inventory
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-primary" style={{ marginRight: '10px', marginBottom: '10px' }}>
                  Browse Products
                </button>
                <button className="btn btn-secondary" style={{ marginBottom: '10px' }}>
                  View Orders
                </button>
              </>
            )}
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h3>Marketplace Stats</h3>
          <div style={{ marginTop: '15px' }}>
            <p>🛍️ Total Products: 1,234</p>
            <p>👥 Active Users: 5,678</p>
            <p>📦 Orders Today: 42</p>
            <p>💰 Revenue: $12,345</p>
          </div>
        </div>
      </div>

      <div style={{
        marginTop: '30px',
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <h3>Recent Activity</h3>
        <div style={{ marginTop: '15px' }}>
          <p>🎉 Welcome to the marketplace! Your account has been successfully created.</p>
          <p style={{ color: '#666', fontSize: '14px', marginTop: '10px' }}>
            This is where you'll see your recent activity, orders, and notifications.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;