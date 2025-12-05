import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import iconImage from '../assets/icon.png';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { register, isAuthenticated, error, clearErrors } = useAuth();
  const navigate = useNavigate();

  const { name, email, password, confirmPassword, role } = formData;

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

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

    if (!name) {
      newErrors.name = 'Name is required';
    } else if (name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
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

    const result = await register({ name, email, password, role });
    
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
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div className="brand" style={{ justifyContent: 'center', marginBottom: '16px', fontSize: '28px' }}>
            <span className="mark" style={{ width: '56px', height: '56px', background: 'transparent' }}>
              <img 
                src={iconImage} 
                alt="Khanah" 
                style={{
                  width: '48px',
                  height: '48px',
                  objectFit: 'contain'
                }}
              />
            </span>
            <span>KHANAH</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--kh-gray-900)', marginBottom: '8px' }}>Create Account</h1>
          <p className="muted" style={{ fontSize: '15px' }}>Join Khanah marketplace today</p>
        </div>

        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--kh-gray-700)' }}>
              👤 Full Name
            </label>
            <input
              type="text"
              placeholder="Enter your full name"
              name="name"
              value={name}
              onChange={onChange}
              className="form-control"
              style={{
                borderColor: errors.name ? 'var(--kh-coral)' : 'var(--kh-gray-300)',
                fontSize: '15px'
              }}
              required
            />
            {errors.name && <div className="error" style={{ marginTop: '6px' }}>⚠️ {errors.name}</div>}
          </div>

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
              🏪 Account Type
            </label>
            <select
              name="role"
              value={role}
              onChange={onChange}
              className="form-control"
              style={{ fontSize: '15px' }}
            >
              <option value="user">🛒 Buyer - Browse and purchase products</option>
              <option value="seller">🏬 Seller - Sell your products</option>
            </select>
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--kh-gray-700)' }}>
              🔒 Password
            </label>
            <input
              type="password"
              placeholder="At least 6 characters"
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

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--kh-gray-700)' }}>
              🔐 Confirm Password
            </label>
            <input
              type="password"
              placeholder="Re-enter your password"
              name="confirmPassword"
              value={confirmPassword}
              onChange={onChange}
              className="form-control"
              style={{
                borderColor: errors.confirmPassword ? 'var(--kh-coral)' : 'var(--kh-gray-300)',
                fontSize: '15px'
              }}
              minLength="6"
              required
            />
            {errors.confirmPassword && <div className="error" style={{ marginTop: '6px' }}>⚠️ {errors.confirmPassword}</div>}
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
            {loading ? '⏳ Creating Account...' : '🎉 Create Account'}
          </button>
        </form>

        <div className="auth-link" style={{ marginTop: '32px' }}>
          <div style={{
            textAlign: 'center',
            paddingTop: '24px',
            borderTop: '1px solid var(--kh-gray-200)',
            fontSize: '14px',
            color: 'var(--kh-gray-600)'
          }}>
            <span>Already have an account? </span>
            <Link to="/login" style={{ color: 'var(--kh-navy)', fontWeight: '600', textDecoration: 'none' }}>Sign in here →</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;