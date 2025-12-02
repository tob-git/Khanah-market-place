import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

// Utility function for better timestamp formatting
const formatTimestamp = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now - date;
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInHours < 24) return `${diffInHours}h ago`;
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const OrderComments = ({ orderId, onClose, onCommentAdded }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [commentCount, setCommentCount] = useState(0);

  useEffect(() => {
    if (orderId) {
      fetchComments();
    }
  }, [orderId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/comments/order/${orderId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        setComments(response.data.data);
        setCommentCount(response.data.data.length);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch comments');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      const response = await axios.post(`/api/comments/order/${orderId}`, {
        content: newComment
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        setComments(prev => [...prev, response.data.data]);
        setCommentCount(prev => prev + 1);
        setNewComment('');
        // Notify parent component of new comment
        if (onCommentAdded) onCommentAdded();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editContent.trim()) return;

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`/api/comments/${commentId}`, {
        content: editContent
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        setComments(prev => prev.map(comment => 
          comment._id === commentId ? response.data.data : comment
        ));
        setEditingId(null);
        setEditContent('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/comments/${commentId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      setComments(prev => prev.filter(comment => comment._id !== commentId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  const startEdit = (comment) => {
    setEditingId(comment._id);
    setEditContent(comment.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCommentTypeLabel = (type) => {
    switch (type) {
      case 'buyer_comment': return '💬 Buyer';
      case 'seller_response': return '🏪 Seller';
      case 'system_update': return '🔄 System';
      default: return '💬';
    }
  };

  const getCommentStyle = (type, authorId) => {
    const isMyComment = authorId === user?._id;
    
    return {
      alignSelf: isMyComment ? 'flex-end' : 'flex-start',
      maxWidth: '80%',
      backgroundColor: isMyComment 
        ? type === 'buyer_comment' ? '#007bff' : '#28a745'
        : '#f8f9fa',
      color: isMyComment ? 'white' : '#333',
      borderRadius: '15px',
      padding: '12px 16px',
      marginBottom: '10px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    };
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
        <div>Loading comments...</div>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '15px',
        width: '100%',
        maxWidth: '600px',
        height: '80vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #eee',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h3 style={{ margin: 0, color: '#333' }}>
            {user?.role === 'seller' ? '📞 Customer Messages' : '💬 Order Comments'} 
            {commentCount > 0 && (
              <span style={{ 
                background: '#3b82f6', 
                color: 'white', 
                padding: '2px 8px', 
                borderRadius: '12px', 
                fontSize: '12px',
                marginLeft: '8px'
              }}>
                {commentCount}
              </span>
            )}
          </h3>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#666'
            }}
          >
            ×
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            backgroundColor: '#f8d7da',
            color: '#721c24',
            padding: '10px 20px',
            borderBottom: '1px solid #f5c6cb'
          }}>
            {error}
          </div>
        )}

        {/* Comments List */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {comments.length === 0 ? (
            <div style={{
              textAlign: 'center',
              color: '#666',
              padding: '40px',
              fontSize: '16px'
            }}>
              💬 No comments yet. Start the conversation!
            </div>
          ) : (
            comments.map((comment) => (
              <div
                key={comment._id}
                style={getCommentStyle(comment.type, comment.author._id)}
              >
                {/* Comment Header */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '8px',
                  fontSize: '12px',
                  opacity: 0.8
                }}>
                  <span>
                    {getCommentTypeLabel(comment.type)} {comment.author.name}
                  </span>
                  &nbsp;
                  <span>{formatTimestamp(comment.createdAt)}</span>
                </div>

                {/* Comment Content */}
                {editingId === comment._id ? (
                  <div>
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      style={{
                        width: '100%',
                        minHeight: '60px',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        padding: '8px',
                        fontSize: '14px',
                        resize: 'vertical'
                      }}
                      maxLength={1000}
                    />
                    <div style={{
                      display: 'flex',
                      gap: '8px',
                      marginTop: '8px'
                    }}>
                      <button
                        onClick={() => handleEditComment(comment._id)}
                        style={{
                          padding: '4px 12px',
                          backgroundColor: '#28a745',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        style={{
                          padding: '4px 12px',
                          backgroundColor: '#6c757d',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p style={{
                      margin: 0,
                      fontSize: '14px',
                      lineHeight: '1.4',
                      wordBreak: 'break-word'
                    }}>
                      {comment.content}
                    </p>
                    
                    {comment.isEdited && (
                      <div style={{
                        fontSize: '11px',
                        opacity: 0.7,
                        marginTop: '4px'
                      }}>
                        (edited)
                      </div>
                    )}

                    {/* Comment Actions */}
                    {comment.author._id === user?._id && (
                      <div style={{
                        display: 'flex',
                        gap: '8px',
                        marginTop: '8px',
                        fontSize: '11px'
                      }}>
                        <button
                          onClick={() => startEdit(comment)}
                          style={{
                            background: 'rgba(255,255,255,0.2)',
                            color: 'inherit',
                            border: '1px solid rgba(255,255,255,0.3)',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteComment(comment._id)}
                          style={{
                            background: 'rgba(220,53,69,0.8)',
                            color: 'white',
                            border: 'none',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Add Comment Form */}
        <form onSubmit={handleAddComment} style={{
          padding: '20px',
          borderTop: '1px solid #eee'
        }}>
          <div style={{ marginBottom: '10px' }}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={user?.role === 'seller' ? "Reply to customer inquiry..." : "Ask seller a question or report an issue..."}
              style={{
                width: '100%',
                minHeight: '80px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '14px',
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
              maxLength={1000}
              disabled={submitting}
            />
            <div style={{
              fontSize: '12px',
              color: '#666',
              textAlign: 'right',
              marginTop: '4px'
            }}>
              {newComment.length}/1000
            </div>
          </div>
          
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ fontSize: '12px', color: '#666' }}>
              💡 Share updates, ask questions, or provide feedback about your order
            </div>
            <button
              type="submit"
              disabled={!newComment.trim() || submitting}
              style={{
                padding: '10px 20px',
                backgroundColor: newComment.trim() ? '#007bff' : '#ccc',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: newComment.trim() ? 'pointer' : 'not-allowed',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderComments;