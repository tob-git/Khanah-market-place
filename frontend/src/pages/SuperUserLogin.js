import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SuperUserLogin = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginSuperUser, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user?.role === 'superuser') {
      navigate('/superuser/dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  const { username, password } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    const result = await loginSuperUser({ username, password });

    if (result.success) {
      navigate('/superuser/dashboard');
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  return (
    <div style={styles.container}>
      {/* Animated Background Elements */}
      <div style={styles.backgroundOverlay}>
        <div style={{...styles.blob, ...styles.blob1}}></div>
        <div style={{...styles.blob, ...styles.blob2}}></div>
        <div style={{...styles.blob, ...styles.blob3}}></div>
      </div>

      <div style={styles.card} className="animate-fade-in">
        <div style={styles.cardInner}>
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.iconContainer}>
              <svg 
                style={styles.icon}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" 
                />
              </svg>
            </div>
            <h2 style={styles.title}>Super User Access</h2>
            <p style={styles.subtitle}>System Administrator Login</p>
            <div style={styles.statusContainer}>
              <div style={styles.statusDot}></div>
              <span style={styles.statusText}>System Online</span>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div style={styles.errorBox} className="animate-slide-in">
              <div style={styles.errorContent}>
                <svg style={styles.errorIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p style={styles.errorText}>{error}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={onSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label htmlFor="username" style={styles.label}>
                <svg style={styles.labelIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={username}
                onChange={onChange}
                style={styles.input}
                placeholder="Enter admin username"
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label htmlFor="password" style={styles.label}>
                <svg style={styles.labelIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                onChange={onChange}
                style={styles.input}
                placeholder="Enter admin password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.button,
                ...(loading ? styles.buttonDisabled : {})
              }}
            >
              {loading ? (
                <span style={styles.buttonContent}>
                  <svg style={styles.spinner} fill="none" viewBox="0 0 24 24">
                    <circle style={styles.spinnerCircle} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path style={styles.spinnerPath} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Authenticating...
                </span>
              ) : (
                <span style={styles.buttonContent}>
                  <svg style={styles.buttonIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Access System
                </span>
              )}
            </button>
          </form>

          {/* Footer */}
          <div style={styles.footer}>
            <a 
              href="/login" 
              style={styles.backLink}
            >
              <svg style={styles.backIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Back to regular login</span>
            </a>
          </div>

          {/* Warning */}
          <div style={styles.warning}>
            <div style={styles.warningContent}>
              <div style={styles.warningIconContainer}>
                <svg style={styles.warningIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div style={styles.warningText}>
                <p style={styles.warningTitle}>
                  Authorized Personnel Only
                </p>
                <p style={styles.warningSubtitle}>
                  All authentication attempts are monitored and logged
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Security Badge */}
        <div style={styles.securityBadge}>
          <div style={styles.securityContent}>
            <svg style={styles.securityIcon} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Encrypted Connection</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1e1b4b 0%, #581c87 50%, #831843 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden'
  },
  backgroundOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    pointerEvents: 'none'
  },
  blob: {
    position: 'absolute',
    width: '320px',
    height: '320px',
    borderRadius: '50%',
    filter: 'blur(60px)',
    opacity: 0.2,
    animation: 'pulse-slow 3s ease-in-out infinite'
  },
  blob1: {
    top: '-160px',
    right: '-160px',
    background: '#a855f7'
  },
  blob2: {
    bottom: '-160px',
    left: '-160px',
    background: '#ec4899',
    animationDelay: '1s'
  },
  blob3: {
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    background: '#6366f1',
    animationDelay: '2s'
  },
  card: {
    maxWidth: '450px',
    width: '100%',
    position: 'relative',
    zIndex: 10
  },
  cardInner: {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '24px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    padding: '40px',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease'
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px'
  },
  iconContainer: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '80px',
    height: '80px',
    background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #6366f1 100%)',
    borderRadius: '50%',
    marginBottom: '16px',
    boxShadow: '0 10px 25px rgba(168, 85, 247, 0.5)',
    transition: 'transform 0.3s ease',
    cursor: 'pointer'
  },
  icon: {
    width: '40px',
    height: '40px',
    color: 'white'
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: 'white',
    marginBottom: '8px',
    textShadow: '0 2px 10px rgba(0, 0, 0, 0.3)'
  },
  subtitle: {
    color: '#d1d5db',
    fontSize: '18px',
    marginBottom: '16px'
  },
  statusContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginTop: '16px'
  },
  statusDot: {
    width: '8px',
    height: '8px',
    background: '#4ade80',
    borderRadius: '50%',
    animation: 'pulse 2s ease-in-out infinite'
  },
  statusText: {
    color: '#86efac',
    fontSize: '14px'
  },
  errorBox: {
    marginBottom: '24px',
    padding: '16px',
    background: 'rgba(239, 68, 68, 0.2)',
    border: '1px solid rgba(248, 113, 113, 0.5)',
    borderRadius: '12px',
    backdropFilter: 'blur(10px)'
  },
  errorContent: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  errorIcon: {
    width: '20px',
    height: '20px',
    color: '#fca5a5'
  },
  errorText: {
    color: '#fecaca',
    fontSize: '14px',
    fontWeight: '500',
    margin: 0
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  formGroup: {
    transition: 'transform 0.3s ease'
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '14px',
    fontWeight: '600',
    color: 'white',
    marginBottom: '8px'
  },
  labelIcon: {
    width: '16px',
    height: '16px',
    marginRight: '8px',
    color: '#d8b4fe'
  },
  input: {
    width: '100%',
    padding: '16px 20px',
    background: 'rgba(255, 255, 255, 0.1)',
    border: '2px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '12px',
    color: 'white',
    fontSize: '16px',
    outline: 'none',
    transition: 'all 0.3s ease',
    backdropFilter: 'blur(10px)'
  },
  button: {
    width: '100%',
    background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #6366f1 100%)',
    color: 'white',
    padding: '16px 24px',
    borderRadius: '12px',
    fontSize: '18px',
    fontWeight: 'bold',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 10px 25px rgba(168, 85, 247, 0.3)',
    position: 'relative',
    overflow: 'hidden'
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed'
  },
  buttonContent: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  buttonIcon: {
    width: '20px',
    height: '20px'
  },
  spinner: {
    width: '24px',
    height: '24px',
    animation: 'spin 1s linear infinite'
  },
  spinnerCircle: {
    opacity: 0.25
  },
  spinnerPath: {
    opacity: 0.75
  },
  footer: {
    marginTop: '32px',
    textAlign: 'center'
  },
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    color: '#d8b4fe',
    textDecoration: 'none',
    transition: 'color 0.3s ease',
    fontWeight: '500'
  },
  backIcon: {
    width: '16px',
    height: '16px',
    marginRight: '8px',
    transition: 'transform 0.3s ease'
  },
  warning: {
    marginTop: '24px',
    padding: '16px',
    background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.2) 0%, rgba(249, 115, 22, 0.2) 100%)',
    border: '2px solid rgba(250, 204, 21, 0.3)',
    borderRadius: '12px',
    backdropFilter: 'blur(10px)'
  },
  warningContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  warningIconContainer: {
    flexShrink: 0
  },
  warningIcon: {
    width: '24px',
    height: '24px',
    color: '#fde047',
    animation: 'pulse 2s ease-in-out infinite'
  },
  warningText: {
    textAlign: 'left'
  },
  warningTitle: {
    color: '#fef08a',
    fontSize: '14px',
    fontWeight: '600',
    margin: 0,
    marginBottom: '4px'
  },
  warningSubtitle: {
    color: '#fde047',
    fontSize: '12px',
    margin: 0
  },
  securityBadge: {
    marginTop: '24px',
    textAlign: 'center'
  },
  securityContent: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    color: '#d1d5db',
    fontSize: '14px'
  },
  securityIcon: {
    width: '16px',
    height: '16px',
    color: '#4ade80'
  }
};

export default SuperUserLogin;
