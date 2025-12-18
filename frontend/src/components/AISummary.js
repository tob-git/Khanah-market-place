import React, { useState } from 'react';
import api from '../services/api';

const AISummary = ({ productId, productName }) => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSummary, setShowSummary] = useState(false);

  const fetchAISummary = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await api.get(`/reviews/product/${productId}/summary`);
      
      if (response.data.success) {
        const data = response.data.data;
        
        // Check if there was an error in AI generation
        if (data.error === 'service_unavailable') {
          setError('⏳ AI service is temporarily busy. Please try again in a few moments.');
          setSummary(data);
          setShowSummary(true);
        } else if (data.error === 'generation_failed') {
          setError('Unable to generate AI summary. You can still read individual reviews below.');
          setSummary(data);
          setShowSummary(true);
        } else {
          setSummary(data);
          setShowSummary(true);
        }
      }
    } catch (err) {
      console.error('Error fetching AI summary:', err);
      
      // More detailed error messaging
      if (err.response?.status === 503) {
        setError('⏳ AI service is temporarily overloaded. Please try again in a minute.');
      } else if (err.response?.status === 500) {
        setError('Unable to generate summary at this time. Please try again later.');
      } else {
        setError(err.response?.data?.message || 'Failed to generate summary');
      }
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive': return '#10b981';
      case 'negative': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case 'positive': return '😊';
      case 'negative': return '😕';
      default: return '😐';
    }
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '16px',
      padding: '20px',
      margin: '20px 0',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255,255,255,0.2)',
      boxShadow: '0 8px 32px rgba(31, 38, 135, 0.37)'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px'
      }}>
        <h3 style={{
          margin: 0,
          color: 'white',
          fontSize: '18px',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          🤖 AI Customer Insights
        </h3>
        
        {!showSummary && (
          <button
            onClick={fetchAISummary}
            disabled={loading}
            style={{
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.3)',
              padding: '8px 16px',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease'
            }}
            onMouseOver={(e) => {
              if (!loading) {
                e.target.style.background = 'rgba(255,255,255,0.3)';
              }
            }}
            onMouseOut={(e) => {
              if (!loading) {
                e.target.style.background = 'rgba(255,255,255,0.2)';
              }
            }}
          >
            {loading ? '🔄 Analyzing...' : '✨ Generate Summary'}
          </button>
        )}
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.2)',
          color: '#fee2e2',
          padding: '12px',
          borderRadius: '8px',
          fontSize: '14px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px'
        }}>
          <span>⚠️</span>
          <div>
            <div>{error}</div>
            {error.includes('overloaded') || error.includes('busy') ? (
              <div style={{ marginTop: '8px', fontSize: '12px', opacity: 0.9 }}>
                💡 Tip: The AI model is experiencing high demand. Try again in a few moments.
              </div>
            ) : null}
          </div>
        </div>
      )}

      {showSummary && summary && (
        <div style={{
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '12px',
          padding: '20px',
          backdropFilter: 'blur(5px)'
        }}>
          {/* Overall Summary */}
          <div style={{
            marginBottom: '20px',
            padding: '16px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '8px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <span style={{ fontSize: '20px' }}>
                {getSentimentIcon(summary.sentiment)}
              </span>
              <span style={{
                color: getSentimentColor(summary.sentiment),
                fontWeight: '600',
                textTransform: 'capitalize',
                background: 'rgba(255,255,255,0.2)',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px'
              }}>
                {summary.sentiment} Sentiment
              </span>
              {summary.totalReviews > 0 && (
                <span style={{
                  color: 'rgba(255,255,255,0.8)',
                  fontSize: '12px'
                }}>
                  ({summary.totalReviews} reviews analyzed)
                </span>
              )}
            </div>
            <p style={{
              color: 'rgba(255,255,255,0.9)',
              margin: 0,
              fontSize: '14px',
              lineHeight: '1.5'
            }}>
              {summary.summary}
            </p>
          </div>

          {/* Positive Points */}
          {summary.positivePoints && summary.positivePoints.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{
                color: '#a7f3d0',
                fontSize: '14px',
                fontWeight: '600',
                margin: '0 0 8px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                ✅ What Customers Love
              </h4>
              <ul style={{
                margin: 0,
                paddingLeft: '16px',
                color: 'rgba(255,255,255,0.8)',
                fontSize: '13px'
              }}>
                {summary.positivePoints.map((point, index) => (
                  <li key={index} style={{ marginBottom: '4px' }}>{point}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Concerns */}
          {summary.concerns && summary.concerns.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{
                color: '#fecaca',
                fontSize: '14px',
                fontWeight: '600',
                margin: '0 0 8px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                ⚠️ Customer Concerns
              </h4>
              <ul style={{
                margin: 0,
                paddingLeft: '16px',
                color: 'rgba(255,255,255,0.8)',
                fontSize: '13px'
              }}>
                {summary.concerns.map((concern, index) => (
                  <li key={index} style={{ marginBottom: '4px' }}>{concern}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendation */}
          <div style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '16px',
            borderRadius: '8px',
            borderLeft: '4px solid #60a5fa'
          }}>
            <h4 style={{
              color: '#bfdbfe',
              fontSize: '14px',
              fontWeight: '600',
              margin: '0 0 8px 0',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              💡 AI Recommendation
            </h4>
            <p style={{
              color: 'rgba(255,255,255,0.9)',
              margin: 0,
              fontSize: '13px',
              lineHeight: '1.5'
            }}>
              {summary.recommendation}
            </p>
          </div>

          {/* Regenerate Button */}
          <div style={{
            marginTop: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <button
              onClick={() => setShowSummary(false)}
              style={{
                background: 'rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.8)',
                border: '1px solid rgba(255,255,255,0.2)',
                padding: '6px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Hide Summary
            </button>
            <button
              onClick={fetchAISummary}
              disabled={loading}
              style={{
                background: 'rgba(255,255,255,0.2)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.3)',
                padding: '6px 12px',
                borderRadius: '6px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '12px'
              }}
            >
              {loading ? '🔄' : '🔄 Refresh'}
            </button>
          </div>
        </div>
      )}

      {!showSummary && !loading && (
        <p style={{
          color: 'rgba(255,255,255,0.8)',
          fontSize: '14px',
          margin: 0,
          textAlign: 'center'
        }}>
          Get AI-powered insights from customer reviews and feedback to help make your purchase decision.
        </p>
      )}
    </div>
  );
};

export default AISummary;