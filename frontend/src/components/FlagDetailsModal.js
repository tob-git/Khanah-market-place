import React, { useState, useEffect } from 'react';
import { flagAPI } from '../services/api';

const FlagDetailsModal = ({ isOpen, onClose, userId, userName, userRole }) => {
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && userId) {
      fetchUserFlags();
    }
  }, [isOpen, userId]);

  const fetchUserFlags = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await flagAPI.getReceivedFlags();
      // Filter flags for the specific user
      const userFlags = response.data.data.filter(flag => flag.flaggedUser._id === userId);
      setFlags(userFlags);
    } catch (error) {
      console.error('Error fetching user flags:', error);
      setError('Failed to load flag details');
    } finally {
      setLoading(false);
    }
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
        maxWidth: '600px',
        maxHeight: '80vh',
        overflow: 'auto'
      }}>
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ margin: '0 0 8px 0', color: '#1f2937', fontSize: '18px', fontWeight: '600' }}>
            🚩 Flags for {userName} ({userRole})
          </h3>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
            Total flags: {flags.length}
          </p>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>⏳</div>
            <p style={{ color: '#6b7280' }}>Loading flag details...</p>
          </div>
        )}

        {error && (
          <div style={{
            padding: '12px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            color: '#dc2626',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        {!loading && !error && flags.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
            <p style={{ color: '#6b7280' }}>No flags found for this user.</p>
          </div>
        )}

        {!loading && !error && flags.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {flags.map((flag) => (
              <div
                key={flag._id}
                style={{
                  padding: '16px',
                  background: '#f9fafb',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <p style={{ margin: '0 0 4px 0', color: '#1f2937', fontSize: '14px', fontWeight: '600' }}>
                      Flagged by: {flag.flaggedBy.name}
                    </p>
                    <p style={{ margin: 0, color: '#6b7280', fontSize: '12px' }}>
                      Order #{flag.order.orderNumber} • {formatDate(flag.createdAt)}
                    </p>
                  </div>
                  <span style={{
                    padding: '4px 8px',
                    background: '#fef2f2',
                    color: '#dc2626',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: '600'
                  }}>
                    {flag.role}
                  </span>
                </div>
                <div style={{
                  padding: '12px',
                  background: 'white',
                  borderRadius: '6px',
                  border: '1px solid #e5e7eb'
                }}>
                  <p style={{ margin: 0, color: '#374151', fontSize: '14px', lineHeight: '1.5' }}>
                    {flag.reason}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              padding: '10px 20px',
              background: '#f3f4f6',
              color: '#374151',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlagDetailsModal;