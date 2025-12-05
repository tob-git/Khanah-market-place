import React, { useState, useEffect } from 'react';
import { ratingAPI } from '../services/api';

const RatingModal = ({ isOpen, onClose, orderId, productId, productName, sellerName, onRatingSuccess, existingRating = null }) => {
  const [rating, setRating] = useState(existingRating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Update rating when existingRating changes
  useEffect(() => {
    setRating(existingRating || 0);
  }, [existingRating]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await ratingAPI.createRating({
        orderId,
        productId,
        rating
      });

      onRatingSuccess(existingRating ? 'updated' : 'submitted');
      onClose();
      setRating(0);
      setError('');
    } catch (error) {
      console.error('Error submitting rating:', error);
      setError(error.response?.data?.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  const renderStars = () => {
    return Array.from({ length: 5 }, (_, index) => {
      const starValue = index + 1;
      return (
        <button
          key={index}
          type="button"
          onClick={() => setRating(starValue)}
          onMouseEnter={() => setHoverRating(starValue)}
          onMouseLeave={() => setHoverRating(0)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '24px',
            color: starValue <= (hoverRating || rating) ? '#fbbf24' : '#d1d5db',
            padding: '2px'
          }}
        >
          ★
        </button>
      );
    });
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        width: '100%',
        maxWidth: '500px',
        maxHeight: '90vh',
        overflow: 'auto'
      }}>
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ margin: '0 0 8px 0', color: '#1f2937', fontSize: '18px', fontWeight: '600' }}>
            {existingRating ? '✏️ Edit Your Rating' : '⭐ Rate This Product'}
          </h3>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
            Rate <strong>{productName}</strong> from <strong>{sellerName}</strong>
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '12px',
              color: '#374151',
              fontSize: '16px',
              fontWeight: '500'
            }}>
              Rating *
            </label>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
              {renderStars()}
            </div>
            <p style={{ margin: 0, fontSize: '14px', color: '#6b7280' }}>
              {rating > 0 && (
                <>
                  You rated: {rating} star{rating !== 1 ? 's' : ''}
                  {rating === 1 && ' - Poor'}
                  {rating === 2 && ' - Fair'}
                  {rating === 3 && ' - Good'}
                  {rating === 4 && ' - Very Good'}
                  {rating === 5 && ' - Excellent'}
                </>
              )}
            </p>
          </div>

          {error && (
            <div style={{
              padding: '12px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              marginBottom: '20px',
              color: '#dc2626',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              style={{
                padding: '10px 20px',
                background: '#f3f4f6',
                color: '#374151',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || rating === 0}
              style={{
                padding: '10px 20px',
                background: '#fbbf24',
                color: '#1f2937',
                border: 'none',
                borderRadius: '8px',
                cursor: loading || rating === 0 ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {loading ? 'Submitting...' : (existingRating ? '✏️ Update Rating' : '⭐ Submit Rating')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RatingModal;