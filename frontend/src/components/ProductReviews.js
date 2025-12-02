import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const ProductReviews = ({ productId, productName }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddReview, setShowAddReview] = useState(false);
  const [newReview, setNewReview] = useState({
    title: '',
    comment: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [pagination, setPagination] = useState({});
  const [stats, setStats] = useState({});

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async (page = 1) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/reviews/product/${productId}?page=${page}&limit=5`);
      
      if (response.data.success) {
        setReviews(response.data.data.reviews);
        setPagination(response.data.data.pagination);
        setStats(response.data.data.stats);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
      setError(err.response?.data?.message || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    if (!user) {
      setError('Please log in to leave a review');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const response = await axios.post(`/api/reviews/product/${productId}`, newReview, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });

      if (response.data.success) {
        setNewReview({ title: '', comment: '' });
        setShowAddReview(false);
        fetchReviews(); // Refresh reviews
      }
    } catch (err) {
      console.error('Error submitting review:', err);
      setError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };



  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '12px',
      padding: '24px',
      margin: '20px 0',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)',
      border: '1px solid #e5e7eb'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <div>
          <h3 style={{
            margin: '0 0 8px 0',
            color: '#1f2937',
            fontSize: '20px',
            fontWeight: '600'
          }}>
            Customer Reviews
          </h3>
          {stats.totalReviews > 0 && (
            <div style={{ color: '#6b7280' }}>
              ({stats.totalReviews} {stats.totalReviews === 1 ? 'review' : 'reviews'})
            </div>
          )}
        </div>

        {user && (
          <button
            onClick={() => setShowAddReview(!showAddReview)}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            {showAddReview ? 'Cancel' : 'Write Review'}
          </button>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div style={{
          background: '#fef2f2',
          color: '#dc2626',
          padding: '12px',
          borderRadius: '8px',
          marginBottom: '16px',
          fontSize: '14px'
        }}>
          {error}
        </div>
      )}

      {/* Add Review Form */}
      {showAddReview && user && (
        <form onSubmit={handleSubmitReview} style={{
          background: '#f9fafb',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '24px',
          border: '1px solid #e5e7eb'
        }}>
          <h4 style={{
            margin: '0 0 16px 0',
            color: '#1f2937',
            fontSize: '16px',
            fontWeight: '600'
          }}>
            Write Your Review
          </h4>



          {/* Title */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500',
              color: '#374151'
            }}>
              Review Title
            </label>
            <input
              type="text"
              value={newReview.title}
              onChange={(e) => setNewReview(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Summarize your experience..."
              maxLength={100}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Comment */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500',
              color: '#374151'
            }}>
              Your Review
            </label>
            <textarea
              value={newReview.comment}
              onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
              placeholder="Tell others about your experience with this product..."
              minLength={10}
              maxLength={1000}
              rows={4}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
            />
            <div style={{
              fontSize: '12px',
              color: '#6b7280',
              marginTop: '4px'
            }}>
              {newReview.comment.length}/1000 characters
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            style={{
              background: submitting ? '#9ca3af' : '#10b981',
              color: 'white',
              border: 'none',
              padding: '10px 24px',
              borderRadius: '6px',
              cursor: submitting ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      )}

      {/* Reviews List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Loading reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: '#6b7280',
          background: '#f9fafb',
          borderRadius: '8px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
          <h4 style={{ margin: '0 0 8px 0', color: '#374151' }}>No Reviews Yet</h4>
          <p style={{ margin: 0 }}>Be the first to share your experience with this product!</p>
        </div>
      ) : (
        <div>
          {reviews.map((review) => (
            <div
              key={review._id}
              style={{
                padding: '20px',
                borderBottom: '1px solid #e5e7eb',
                marginBottom: '16px'
              }}
            >
              {/* Review Header */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '12px'
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontWeight: '600', color: '#1f2937' }}>
                      {review.user?.name || 'Anonymous'}
                    </span>
                    {review.isVerifiedPurchase && (
                      <span style={{
                        background: '#10b981',
                        color: 'white',
                        fontSize: '10px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontWeight: '500'
                      }}>
                        Verified Purchase
                      </span>
                    )}
                  </div>

                </div>
                <div style={{ color: '#6b7280', fontSize: '12px' }}>
                  {formatDate(review.createdAt)}
                </div>
              </div>

              {/* Review Content */}
              <h4 style={{
                margin: '0 0 8px 0',
                color: '#1f2937',
                fontSize: '16px',
                fontWeight: '600'
              }}>
                {review.title}
              </h4>
              <p style={{
                margin: 0,
                color: '#374151',
                lineHeight: '1.6',
                fontSize: '14px'
              }}>
                {review.comment}
              </p>
            </div>
          ))}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '8px',
              marginTop: '20px'
            }}>
              {pagination.hasPrev && (
                <button
                  onClick={() => fetchReviews(pagination.currentPage - 1)}
                  style={{
                    padding: '8px 16px',
                    border: '1px solid #d1d5db',
                    background: 'white',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  Previous
                </button>
              )}
              <span style={{
                padding: '8px 16px',
                color: '#374151',
                display: 'flex',
                alignItems: 'center'
              }}>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              {pagination.hasNext && (
                <button
                  onClick={() => fetchReviews(pagination.currentPage + 1)}
                  style={{
                    padding: '8px 16px',
                    border: '1px solid #d1d5db',
                    background: 'white',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  Next
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductReviews;