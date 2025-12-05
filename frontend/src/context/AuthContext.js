import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

// Set base URL for axios
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  loading: true,
  error: null
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'USER_LOADED':
      localStorage.setItem('user', JSON.stringify(action.payload));
      return {
        ...state,
        isAuthenticated: true,
        loading: false,
        user: action.payload
      };
    case 'LOGIN_SUCCESS':
    case 'REGISTER_SUCCESS':
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload));
      return {
        ...state,
        token: action.payload.token,
        user: action.payload,
        isAuthenticated: true,
        loading: false,
        error: null
      };
    case 'AUTH_ERROR':
    case 'LOGIN_FAIL':
    case 'REGISTER_FAIL':
    case 'LOGOUT':
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return {
        ...state,
        token: null,
        isAuthenticated: false,
        loading: false,
        user: null,
        error: action.payload
      };
    case 'CLEAR_ERRORS':
      return {
        ...state,
        error: null
      };
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Set auth token
  const setAuthToken = (token) => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  };

  // Load user
  const loadUser = async () => {
    const token = localStorage.getItem('token');
    console.log('Loading user, token exists:', !!token);
    
    if (!token) {
      console.log('No token found, setting auth error');
      dispatch({ type: 'AUTH_ERROR' });
      return;
    }

    setAuthToken(token);

    try {
      console.log('Making request to:', `${API_URL}/auth/profile`);
      const res = await axios.get(`${API_URL}/auth/profile`);
      console.log('User loaded successfully:', res.data.data);
      dispatch({
        type: 'USER_LOADED',
        payload: res.data.data
      });
    } catch (err) {
      console.log('Load user error:', err.response?.status, err.response?.data || err.message);
      dispatch({ type: 'AUTH_ERROR' });
    }
  };

  // Update user data
  const updateUser = (userData) => {
    dispatch({
      type: 'USER_LOADED',
      payload: userData
    });
  };

  // Register user
  const register = async (formData) => {
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    try {
      const res = await axios.post(`${API_URL}/auth/register`, formData, config);
      dispatch({
        type: 'REGISTER_SUCCESS',
        payload: res.data.data
      });
      // Don't call loadUser() here since we already have the user data from registration
      return { success: true, message: res.data.message };
    } catch (err) {
      const error = err.response?.data?.message || 'Registration failed';
      dispatch({
        type: 'REGISTER_FAIL',
        payload: error
      });
      return { success: false, message: error };
    }
  };

  // Login user
  const login = async (formData) => {
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    try {
      const res = await axios.post(`${API_URL}/auth/login`, formData, config);
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: res.data.data
      });
      // Don't call loadUser() here since we already have the user data from login
      return { success: true, message: res.data.message };
    } catch (err) {
      const error = err.response?.data?.message || 'Login failed';
      dispatch({
        type: 'LOGIN_FAIL',
        payload: error
      });
      return { success: false, message: error };
    }
  };

  // Login Super User
  const loginSuperUser = async (formData) => {
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    try {
      const res = await axios.post(`${API_URL}/auth/superuser`, formData, config);
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: res.data.data
      });
      return { success: true, message: res.data.message };
    } catch (err) {
      const error = err.response?.data?.message || 'Super user login failed';
      dispatch({
        type: 'LOGIN_FAIL',
        payload: error
      });
      return { success: false, message: error };
    }
  };

  // Logout
  const logout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  // Clear errors
  const clearErrors = () => {
    dispatch({ type: 'CLEAR_ERRORS' });
  };

  useEffect(() => {
    console.log('AuthContext mounted, loading user...');
    loadUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        loading: state.loading,
        user: state.user,
        error: state.error,
        register,
        login,
        loginSuperUser,
        logout,
        clearErrors,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};