import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('🔄 AuthContext useEffect running');
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    console.log('🔍 Found token:', !!token);
    console.log('🔍 Found savedUser:', !!savedUser);
    
    if (token && savedUser) {
      console.log('✅ Restoring user from localStorage:', JSON.parse(savedUser));
      setUser(JSON.parse(savedUser));
    } else {
      console.log('❌ No existing authentication found');
    }
    setLoading(false);
    console.log('🏁 AuthContext useEffect complete, loading set to false');
  }, []);

  const login = async (credentials) => {
    try {
      console.log('🔐 Login attempt with:', credentials);
      setError(null);
      const response = await authAPI.login(credentials);
      console.log('✅ Login API response:', response.data);
      const { token, user } = response.data;
      
      console.log('💾 Storing token and user in localStorage');
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      console.log('👤 Setting user state to:', user);
      setUser(user);
      
      console.log('🎯 Login successful, returning success');
      return { success: true };
    } catch (error) {
      console.error('❌ Login error:', error);
      const message = error.response?.data?.message || 'Login failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  const register = async (userData) => {
    try {
      setError(null);
      const response = await authAPI.register(userData);
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setError(null);
  };

  const clearError = () => {
    setError(null);
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    clearError,
    isAuthenticated: !!user,
  };

  console.log('🎭 AuthContext value - user:', user, 'isAuthenticated:', !!user);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 