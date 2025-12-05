import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import iconImage from '../assets/icon.png';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { login, isAuthenticated, user, error, clearErrors } = useAuth();
  const navigate = useNavigate();

  const { email, password } = formData;

  useEffect(() => {
    if (isAuthenticated && user) {
      // Redirect based on user role
      if (user.role === 'seller') {
        navigate('/seller/dashboard');
      } else if (user.role === 'buyer') {
        navigate('/dashboard');
      } else {
        navigate('/dashboard');
      }
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    clearErrors();
  }, []);

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear field-specific error when user starts typing
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    return newErrors;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setErrors({});

    const result = await login({ email, password });
    
    setLoading(false);

    if (!result.success) {
      setErrors({ submit: result.message });
    }
  };

  return (
    <div className="auth-container" style={{
      background: 'linear-gradient(135deg, var(--kh-navy) 0%, var(--kh-charcoal) 100%)'
    }}>
      <div className="auth-card" style={{
        maxWidth: '440px',
        boxShadow: 'var(--shadow-lg)'
      }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
            <div style={{
              width: '140px',
              height: '140px',
              background: 'white',
              borderRadius: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
              border: '3px solid rgba(255, 255, 255, 0.3)'
            }}>
              <img
                src={iconImage}
                alt="Khanah"
                style={{
                  width: '110px',
                  height: '110px',
                  objectFit: 'contain'
                }}
              />
            </div>
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: 'var(--kh-gray-900)', marginBottom: '12px' }}>Welcome Back</h1>
          <p className="muted" style={{ fontSize: '16px', fontWeight: '500' }}>Sign in to your account</p>
        </div>

        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--kh-gray-700)' }}>
              📧 Email Address
            </label>
            <input
              type="email"
              placeholder="your@email.com"
              name="email"
              value={email}
              onChange={onChange}
              className="form-control"
              style={{
                borderColor: errors.email ? 'var(--kh-coral)' : 'var(--kh-gray-300)',
                fontSize: '15px'
              }}
              required
            />
            {errors.email && <div className="error" style={{ marginTop: '6px' }}>⚠️ {errors.email}</div>}
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--kh-gray-700)' }}>
              🔒 Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              name="password"
              value={password}
              onChange={onChange}
              className="form-control"
              style={{
                borderColor: errors.password ? 'var(--kh-coral)' : 'var(--kh-gray-300)',
                fontSize: '15px'
              }}
              minLength="6"
              required
            />
            {errors.password && <div className="error" style={{ marginTop: '6px' }}>⚠️ {errors.password}</div>}
          </div>

          {(errors.submit || error) && (
            <div style={{
              background: 'rgba(255, 107, 107, 0.1)',
              border: '1px solid var(--kh-coral)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 16px',
              marginBottom: '20px',
              color: 'var(--kh-coral)',
              fontSize: '14px',
              fontWeight: '500',
              textAlign: 'center'
            }}>
              ⚠️ {errors.submit || error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              fontSize: '16px',
              fontWeight: '600',
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? '⏳ Signing In...' : '🚀 Sign In'}
          </button>
        </form>

        <div className="auth-link" style={{ marginTop: '32px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '16px',
            fontSize: '14px',
            color: 'var(--kh-gray-600)'
          }}>
            <span>Admin?</span>
            <Link to="/superuser/login" style={{ color: 'var(--kh-mint)', fontWeight: '600', textDecoration: 'none' }}>Login here</Link>
          </div>
          <div style={{
            textAlign: 'center',
            paddingTop: '24px',
            borderTop: '1px solid var(--kh-gray-200)',
            fontSize: '14px',
            color: 'var(--kh-gray-600)'
          }}>
            <span>Don't have an account? </span>
            <Link to="/register" style={{ color: 'var(--kh-navy)', fontWeight: '600', textDecoration: 'none' }}>Create one here →</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;