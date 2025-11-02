import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import SuperUserLocations from './SuperUserLocations';
import './SuperUserDashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const SuperUserDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [notification, setNotification] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const { user, logout, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'superuser') {
      navigate('/superuser/login');
    } else {
      loadData();
    }
  }, [user, navigate]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      if (activeTab === 'overview') {
        const statsRes = await axios.get(`${API_URL}/superuser/system/stats`, config);
        setStats(statsRes.data.data);
      } else if (activeTab === 'users') {
        const usersRes = await axios.get(`${API_URL}/superuser/users?limit=50`, config);
        setUsers(usersRes.data.data);
      } else if (activeTab === 'products') {
        const productsRes = await axios.get(`${API_URL}/superuser/products?limit=50`, config);
        setProducts(productsRes.data.data);
      } else if (activeTab === 'categories') {
        const categoriesRes = await axios.get(`${API_URL}/superuser/categories?limit=50`, config);
        setCategories(categoriesRes.data.data);
      } else if (activeTab === 'audit') {
        const logsRes = await axios.get(`${API_URL}/superuser/audit-logs?limit=100`, config);
        setAuditLogs(logsRes.data.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      showNotification('Error loading data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [activeTab]);

  const handleSuspendUser = async (userId, reason) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.post(`${API_URL}/superuser/users/${userId}/suspend`, { reason }, config);
      showNotification('User suspended successfully');
      loadData();
    } catch (error) {
      showNotification(error.response?.data?.message || 'Error suspending user', 'error');
    }
  };

  const handleUnsuspendUser = async (userId) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.post(`${API_URL}/superuser/users/${userId}/unsuspend`, {}, config);
      showNotification('User unsuspended successfully');
      loadData();
    } catch (error) {
      showNotification(error.response?.data?.message || 'Error unsuspending user', 'error');
    }
  };

  const handleToggleProduct = async (productId) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.patch(`${API_URL}/superuser/products/${productId}/toggle-active`, {}, config);
      showNotification('Product status updated');
      loadData();
    } catch (error) {
      showNotification(error.response?.data?.message || 'Error updating product', 'error');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.delete(`${API_URL}/superuser/users/${userId}`, config);
      showNotification('User deleted successfully');
      loadData();
    } catch (error) {
      showNotification(error.response?.data?.message || 'Error deleting user', 'error');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.delete(`${API_URL}/superuser/products/${productId}`, config);
      showNotification('Product deleted successfully');
      loadData();
    } catch (error) {
      showNotification(error.response?.data?.message || 'Error deleting product', 'error');
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.name.trim()) {
      showNotification('Category name is required', 'error');
      return;
    }
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.post(`${API_URL}/superuser/categories`, newCategory, config);
      showNotification('Category added successfully');
      setNewCategory({ name: '', description: '' });
      setShowAddCategory(false);
      loadData();
    } catch (error) {
      showNotification(error.response?.data?.message || 'Error adding category', 'error');
    }
  };

  const handleToggleCategory = async (categoryId) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.patch(`${API_URL}/superuser/categories/${categoryId}/toggle-active`, {}, config);
      showNotification('Category status updated');
      loadData();
    } catch (error) {
      showNotification(error.response?.data?.message || 'Error updating category', 'error');
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
      return;
    }
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.delete(`${API_URL}/superuser/categories/${categoryId}`, config);
      showNotification('Category deleted successfully');
      loadData();
    } catch (error) {
      showNotification(error.response?.data?.message || 'Error deleting category', 'error');
    }
  };

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProducts = products.filter(p =>
    p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCategories = categories.filter(c =>
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-container">
      {/* Notification Toast */}
      {notification && (
        <div className={`notification-toast ${notification.type === 'success' ? 'success' : 'error'}`}>
          {notification.type === 'success' ? (
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-header-content">
          <div className="header-left">
            <div className="header-icon-container">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div className="header-title">
              <h1>Super User Dashboard</h1>
              <p className="header-subtitle">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <span>System Administration & Management</span>
              </p>
            </div>
          </div>
          <div className="header-right">
            <div className="user-info">
              <p className="user-name">{user?.username || 'Super Admin'}</p>
              <p className="user-status">
                <span className="status-dot"></span>
                <span>Online</span>
              </p>
            </div>
            <button onClick={logout} className="logout-btn">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="nav-tabs">
        <div className="nav-tabs-content">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'users', label: 'Users', icon: '👥' },
            { id: 'products', label: 'Products', icon: '📦' },
            { id: 'categories', label: 'Categories', icon: '🏷️' },
            { id: 'locations', label: 'Locations', icon: '📍' },
            { id: 'audit', label: 'Audit Logs', icon: '📋' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {loading ? (
          <div className="loading-container">
            <div className="spinner-wrapper">
              <div className="spinner"></div>
              <div className="spinner-pulse"></div>
            </div>
            <p className="loading-text">Loading dashboard data...</p>
          </div>
        ) : (
          <>
            {/* Overview Tab */}
            {activeTab === 'overview' && stats && (
              <div>
                {/* Stats Grid */}
                <div className="stats-grid">
                  <div className="stat-card blue">
                    <div className="stat-card-content">
                      <div className="stat-info">
                        <p className="stat-label">Total Users</p>
                        <p className="stat-value">{stats.users.total}</p>
                        <div className="stat-details">
                          <span className="stat-badge">👤 Sellers: {stats.users.sellers}</span>
                          <span className="stat-badge">⚠️ Suspended: {stats.users.suspended}</span>
                        </div>
                      </div>
                      <div className="stat-icon-container">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="stat-card green">
                    <div className="stat-card-content">
                      <div className="stat-info">
                        <p className="stat-label">Total Products</p>
                        <p className="stat-value">{stats.products.total}</p>
                        <div className="stat-details">
                          <span className="stat-badge">✓ Active: {stats.products.active}</span>
                          <span className="stat-badge">✕ Blocked: {stats.products.blocked}</span>
                        </div>
                      </div>
                      <div className="stat-icon-container">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      </div>
                    </div>
                  </div>

                                    <div className="stat-card yellow">
                    <div className="stat-card-content">
                      <div className="stat-info">
                        <p className="stat-label">Total Categories</p>
                        <p className="stat-value">{stats.categories.total}</p>
                        <div className="stat-details">
                          <span className="stat-badge">✓ Active: {stats.categories.active}</span>
                          <span className="stat-badge">⚠️ Suspended: {stats.categories.suspended}</span>
                        </div>
                      </div>
                      <div className="stat-icon-container">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="stat-card purple">
                    <div className="stat-card-content">
                      <div className="stat-info">
                        <p className="stat-label">Audit Logs</p>
                        <p className="stat-value">{stats.auditLogs.total}</p>
                        <div className="stat-details">
                          <span className="stat-badge">📝 System Activities</span>
                        </div>
                      </div>
                      <div className="stat-icon-container">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="stat-card pink">
                    <div className="stat-card-content">
                      <div className="stat-info">
                        <p className="stat-label">System Uptime</p>
                        <p className="stat-value">{stats.system.uptime}</p>
                        <div className="stat-details">
                          <span className="status-indicator"></span>
                          System Healthy
                        </div>
                      </div>
                      <div className="stat-icon-container">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* System Information */}
                <div className="system-info-section">
                  <div className="section-header">
                    <div className="section-icon">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <h3 className="section-title">System Information</h3>
                  </div>
                  <div className="info-grid">
                    <div className="info-item purple">
                      <p className="info-label purple">Database Status</p>
                      <p className="info-value">
                        <span className="status-indicator"></span>
                        <span>{stats.system.database.status}</span>
                      </p>
                    </div>
                    <div className="info-item blue">
                      <p className="info-label blue">Database Name</p>
                      <p className="info-value">{stats.system.database.name}</p>
                    </div>
                    <div className="info-item green">
                      <p className="info-label green">Memory Usage</p>
                      <p className="info-value">{stats.system.memoryUsage.heapUsed} / {stats.system.memoryUsage.heapTotal}</p>
                    </div>
                    <div className="info-item pink">
                      <p className="info-label pink">Node Version</p>
                      <p className="info-value">{stats.system.environment.nodeVersion}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="table-section">
                <div className="table-header">
                  <div className="section-header">
                    <div className="section-icon">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="section-title">User Management</h3>
                      <p className="table-subtitle">Manage and monitor all platform users</p>
                    </div>
                  </div>
                  <div className="search-box">
                    <input
                      type="text"
                      placeholder="Search users by name or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="search-input"
                    />
                    <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan="5">
                          <div className="empty-state">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                            </svg>
                            <p className="empty-state-title">No users found</p>
                            <p className="empty-state-description">Try adjusting your search criteria</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map(user => (
                        <tr key={user._id}>
                          <td>
                            <div className="user-cell">
                              <div className="user-avatar">
                                {user.name?.charAt(0).toUpperCase()}
                              </div>
                              <div className="user-name">{user.name}</div>
                            </div>
                          </td>
                          <td>{user.email}</td>
                          <td>
                            <span className={`badge ${user.role === 'admin' ? 'admin' : user.role === 'seller' ? 'seller' : ''}`}>
                              {user.role}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${user.isSuspended ? 'suspended' : 'active'}`}>
                              <span className="status-dot"></span>
                              <span>{user.isSuspended ? 'Suspended' : 'Active'}</span>
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              {user.isSuspended ? (
                                <button
                                  onClick={() => handleUnsuspendUser(user._id)}
                                  className="btn btn-success"
                                >
                                  Unsuspend
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    const reason = prompt('Enter suspension reason:');
                                    if (reason) handleSuspendUser(user._id, reason);
                                  }}
                                  className="btn btn-warning"
                                >
                                  Suspend
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteUser(user._id)}
                                className="btn btn-danger"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Products Tab */}
            {activeTab === 'products' && (
              <div className="table-section">
                <div className="table-header">
                  <div className="section-header">
                    <div className="section-icon">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="section-title">Product Management</h3>
                      <p className="table-subtitle">Monitor and moderate all marketplace products</p>
                    </div>
                  </div>
                  <div className="search-box">
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="search-input"
                    />
                    <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Seller</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan="6">
                          <div className="empty-state">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                            <p className="empty-state-title">No products found</p>
                            <p className="empty-state-description">Try adjusting your search criteria</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map(product => (
                        <tr key={product._id}>
                          <td>
                            <div className="product-cell">
                              <div className="product-icon">📦</div>
                              <div className="product-info">
                                <div className="product-title">{product.title}</div>
                                <div className="product-stock">Stock: {product.stock || 0}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge category">{product.category?.name || 'Unknown Category'}</span>
                          </td>
                          <td>
                            <span className="price">${product.price}</span>
                          </td>
                          <td>{product.seller?.email || 'N/A'}</td>
                          <td>
                            <span className={`badge ${product.isActive ? 'active' : 'blocked'}`}>
                              <span className="status-dot"></span>
                              <span>{product.isActive ? 'Active' : 'Blocked'}</span>
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                onClick={() => handleToggleProduct(product._id)}
                                className={`btn ${product.isActive ? 'btn-danger' : 'btn-success'}`}
                              >
                                {product.isActive ? 'Block' : 'Unblock'}
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product._id)}
                                className="btn btn-danger"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Categories Tab */}
            {activeTab === 'categories' && (
              <div className="table-section">
                <div className="table-header">
                  <div className="section-header">
                    <div className="section-icon">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="section-title">Category Management</h3>
                      <p className="table-subtitle">Manage product categories and control their availability</p>
                    </div>
                  </div>
                  <div className="table-actions">
                    <div className="search-box">
                      <input
                        type="text"
                        placeholder="Search categories..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                      />
                      <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <button
                      onClick={() => setShowAddCategory(true)}
                      className="btn btn-primary"
                    >
                      + Add Category
                    </button>
                  </div>
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Description</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCategories.length === 0 ? (
                      <tr>
                        <td colSpan="4">
                          <div className="empty-state">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <p className="empty-state-title">No categories found</p>
                            <p className="empty-state-description">Try adjusting your search criteria</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredCategories.map(category => (
                        <tr key={category._id}>
                          <td>
                            <div className="category-cell">
                              <div className="category-icon">🏷️</div>
                              <div className="category-name">{category.name}</div>
                            </div>
                          </td>
                          <td>{category.description || 'No description'}</td>
                          <td>
                            <span className={`badge ${category.isActive ? 'active' : 'suspended'}`}>
                              <span className="status-dot"></span>
                              <span>{category.isActive ? 'Active' : 'Suspended'}</span>
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                onClick={() => handleToggleCategory(category._id)}
                                className={`btn ${category.isActive ? 'btn-warning' : 'btn-success'}`}
                              >
                                {category.isActive ? 'Suspend' : 'Activate'}
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(category._id)}
                                className="btn btn-danger"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Locations Tab */}
            {activeTab === 'locations' && <SuperUserLocations token={token} />}

            {/* Audit Logs Tab */}
            {activeTab === 'audit' && (
              <div className="table-section">
                <div className="section-header">
                  <div className="section-icon">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="section-title">Audit Logs</h3>
                    <p className="table-subtitle">Complete system activity trail and monitoring</p>
                  </div>
                </div>
                {auditLogs.length === 0 ? (
                  <div className="empty-state">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="empty-state-title">No audit logs yet</p>
                    <p className="empty-state-description">System activities will appear here</p>
                  </div>
                ) : (
                  <div className="audit-logs">
                    {auditLogs.map(log => (
                      <div key={log._id} className="audit-log-item">
                        <div className="log-header">
                          <div>
                            <div className="log-badges">
                              <span className={`badge ${
                                log.actorType === 'superuser' ? 'admin' :
                                log.actorType === 'admin' ? 'seller' : ''
                              }`}>
                                {log.actorType.toUpperCase()}
                              </span>
                              <span className="badge category">{log.action}</span>
                              <span className="badge">{log.entityType}</span>
                            </div>
                            <p className="log-description">
                              <span className="actor">{log.actorEmail}</span>
                              <span> performed action on </span>
                              <span className="entity">{log.entityType}</span>
                            </p>
                            {log.details && Object.keys(log.details).length > 0 && (
                              <div className="log-details">
                                <p className="log-details-title">Details:</p>
                                <pre>{JSON.stringify(log.details, null, 2)}</pre>
                              </div>
                            )}
                          </div>
                          <div className="log-meta">
                            <div className="log-time">
                              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span>{new Date(log.timestamp).toLocaleString()}</span>
                            </div>
                            {log.ipAddress && (
                              <div className="log-ip">
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                </svg>
                                <span>{log.ipAddress}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Add Category Modal */}
      {showAddCategory && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add New Category</h3>
              <button
                onClick={() => setShowAddCategory(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="categoryName">Category Name *</label>
                <input
                  id="categoryName"
                  type="text"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  placeholder="Enter category name"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label htmlFor="categoryDescription">Description</label>
                <textarea
                  id="categoryDescription"
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  placeholder="Enter category description (optional)"
                  className="form-textarea"
                  rows="3"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowAddCategory(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCategory}
                className="btn btn-primary"
              >
                Add Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperUserDashboard;
