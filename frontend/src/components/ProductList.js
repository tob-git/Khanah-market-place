import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { productAPI } from '../services/api';
import AddProduct from './AddProduct';

const ProductList = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getSellerProducts();

      if (response.data.success) {
        console.log('Products fetched:', response.data.data);
        console.log('First product images:', response.data.data[0]?.images);
        setProducts(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleProductAdded = (newProduct) => {
    setProducts(prev => [newProduct, ...prev]);
  };

  const handleProductUpdated = (updatedProduct) => {
    setProducts(prev => prev.map(product => 
      product._id === updatedProduct._id ? updatedProduct : product
    ));
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await productAPI.deleteProduct(productId);
      setProducts(prev => prev.filter(product => product._id !== productId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '400px'
      }}>
        <div style={{ color: '#666', fontSize: '18px' }}>Loading your products...</div>
      </div>
    );
  }

  return (
    <div style={{
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(10px)',
      borderRadius: '15px',
      padding: '30px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
      border: '1px solid rgba(255, 255, 255, 0.2)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '25px'
      }}>
        <div>
          <h2 style={{ margin: '0 0 5px 0', color: '#333', fontSize: '24px' }}>
            📦 My Products
          </h2>
          <p style={{ margin: 0, color: '#666' }}>
            Manage your product listings and inventory
          </p>
        </div>
        <button
          onClick={() => setShowAddProduct(true)}
          className="btn btn-primary"
          style={{
            padding: '12px 20px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          + Add Product
        </button>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '20px',
          border: '1px solid #f5c6cb'
        }}>
          {error}
        </div>
      )}

      {products.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: '#666'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>📦</div>
          <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>No Products Yet</h3>
          <p style={{ margin: '0 0 20px 0' }}>
            Start selling by adding your first product to Khanah
          </p>
          <button
            onClick={() => setShowAddProduct(true)}
            className="btn btn-primary"
            style={{ padding: '12px 25px' }}
          >
            Add Your First Product
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '20px'
        }}>
          {products.map((product) => (
            <div
              key={product._id}
              style={{
                border: '1px solid #e0e0e0',
                borderRadius: '10px',
                padding: '20px',
                backgroundColor: '#fff',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
              }}
            >
              {product.images && product.images.length > 0 ? (
                <div style={{
                  width: '100%',
                  height: '200px',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  marginBottom: '15px',
                  backgroundColor: '#f8f9fa'
                }}>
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
                      e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23f3f4f6" width="200" height="200"/%3E%3Ctext x="50%25" y="50%25" font-size="64" text-anchor="middle" dy=".3em"%3E📦%3C/text%3E%3C/svg%3E';
                    }}
                  />
                </div>
              ) : (
                <div style={{
                  width: '100%',
                  height: '200px',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  marginBottom: '15px',
                  backgroundColor: '#f8f9fa',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '64px'
                }}>
                  📦
                </div>
              )}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '15px'
              }}>
                <div>
                  <h4 style={{
                    margin: '0 0 5px 0',
                    color: '#333',
                    fontSize: '18px',
                    fontWeight: '600'
                  }}>
                    {product.title}
                  </h4>
                  <span style={{
                    backgroundColor: '#e3f2fd',
                    color: '#1976d2',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    {product.category?.name || 'Unknown Category'}
                  </span>
                </div>
                <div style={{
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: '#28a745'
                }}>
                  ${product.price}
                </div>
              </div>

              <p style={{
                color: '#666',
                fontSize: '14px',
                lineHeight: '1.4',
                marginBottom: '15px',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}>
                {product.description}
              </p>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                marginBottom: '15px',
                fontSize: '13px',
                color: '#666'
              }}>
                <div>
                  <strong>Stock:</strong> {product.stock} units
                </div>
                <div>
                  <strong>Delivery:</strong> {product.deliveryTime.min}-{product.deliveryTime.max} days
                </div>
              </div>

              {product.tags && product.tags.length > 0 && (
                <div style={{ marginBottom: '15px' }}>
                  {product.tags.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      style={{
                        backgroundColor: '#f8f9fa',
                        color: '#6c757d',
                        padding: '2px 6px',
                        borderRadius: '8px',
                        fontSize: '11px',
                        marginRight: '5px',
                        border: '1px solid #e9ecef'
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {user.serviceAreas && user.serviceAreas.length > 0 && (
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>
                    <strong>Ships to:</strong>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {user.serviceAreas.slice(0, 3).map((area, index) => (
                      <span
                        key={index}
                        style={{
                          backgroundColor: '#d1ecf1',
                          color: '#0c5460',
                          padding: '2px 6px',
                          borderRadius: '8px',
                          fontSize: '11px',
                          border: '1px solid #bee5eb'
                        }}
                      >
                        {area.governorate}
                      </span>
                    ))}
                    {user.serviceAreas.length > 3 && (
                      <span
                        style={{
                          backgroundColor: '#f8f9fa',
                          color: '#6c757d',
                          padding: '2px 6px',
                          borderRadius: '8px',
                          fontSize: '11px',
                          border: '1px solid #e9ecef'
                        }}
                      >
                        +{user.serviceAreas.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div style={{
                borderTop: '1px solid #eee',
                paddingTop: '15px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ fontSize: '12px', color: '#999' }}>
                  Created {formatDate(product.createdAt)}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => setEditingProduct(product)}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#17a2b8',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '12px',
                      cursor: 'pointer'
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(product._id)}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '12px',
                      cursor: 'pointer'
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddProduct && (
        <AddProduct
          onProductAdded={handleProductAdded}
          onClose={() => setShowAddProduct(false)}
        />
      )}

      {editingProduct && (
        <AddProduct
          product={editingProduct}
          onProductUpdated={handleProductUpdated}
          onClose={() => setEditingProduct(null)}
        />
      )}
    </div>
  );
};

export default ProductList;