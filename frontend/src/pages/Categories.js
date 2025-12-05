import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { categoryAPI } from '../services/api';
import Header from '../components/Header';

const Categories = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryAPI.getActiveCategories();
      setCategories(response.data.data);
      setError('');
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Failed to load categories. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (categoryId) => {
    navigate(`/category/${categoryId}`);
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>⏳</div>
          <p style={{ color: '#666', fontSize: '18px' }}>Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--kh-gray-50)' }}>
      <Header activePage="categories" />

      {/* Main Content */}
      <div className="container" style={{ paddingTop: '32px', paddingBottom: '40px' }}>
        {error && (
          <div style={{
            background: 'rgba(255, 107, 107, 0.1)',
            border: '1px solid var(--kh-coral)',
            borderRadius: 'var(--radius-md)',
            padding: '15px',
            marginBottom: '20px',
            color: 'var(--kh-coral)',
            fontWeight: '500'
          }}>
            {error}
          </div>
        )}

        {categories.length === 0 ? (
          <div className="empty-state" style={{
            background: 'var(--kh-white)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--kh-gray-200)'
          }}>
            <div className="empty-state-icon">📂</div>
            <h3>No Categories Available</h3>
            <p>There are no active categories at the moment.</p>
          </div>
        ) : (
          <div className="grid">
            {categories.map((category) => (
              <article
                key={category._id}
                onClick={() => handleCategoryClick(category._id)}
                className="card"
                style={{
                  cursor: 'pointer',
                  textAlign: 'center',
                  padding: '30px'
                }}
              >
                <div style={{
                  width: '80px',
                  height: '80px',
                  margin: '0 auto 20px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--kh-navy) 0%, var(--kh-charcoal) 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '36px'
                }}>
                  📦
                </div>
                
                <h3 style={{
                  margin: '0 0 10px 0',
                  fontSize: '20px',
                  fontWeight: '600',
                  color: 'var(--kh-gray-900)'
                }}>
                  {category.name}
                </h3>
                
                {category.description && (
                  <p className="muted" style={{
                    margin: '0 0 15px 0',
                    fontSize: '14px',
                    lineHeight: '1.5'
                  }}>
                    {category.description}
                  </p>
                )}

                <div style={{
                  marginTop: '15px',
                  paddingTop: '15px',
                  borderTop: '1px solid var(--kh-gray-200)'
                }}>
                  <span style={{
                    color: 'var(--kh-mint)',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}>
                    View Products →
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Categories;
