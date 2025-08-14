import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';

const LoginForm = ({ onSwitchToRegister }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, error, clearError, user, isAuthenticated } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    console.log('🚀 Login form submitted with:', formData);
    
    try {
      const result = await login(formData);
      console.log('📋 Login result:', result);
      
      if (result.success) {
        console.log('✅ Login successful, should redirect to dashboard');
        // Force a small delay to see the state change
        setTimeout(() => {
          console.log('⏰ After delay - checking auth state');
          console.log('Current user state:', user);
          console.log('Current isAuthenticated:', isAuthenticated);
        }, 1000);
      } else {
        console.log('❌ Login failed:', result.error);
        setLoading(false);
      }
    } catch (error) {
      console.error('💥 Login error caught:', error);
      setLoading(false);
    }
  };

  // Debug function to test authentication state
  const debugAuth = () => {
    console.log('🔍 Debug Auth State:');
    console.log('Current user:', user);
    console.log('isAuthenticated:', isAuthenticated);
    console.log('Loading:', loading);
    console.log('Error:', error);
    console.log('localStorage token:', localStorage.getItem('token'));
    console.log('localStorage user:', localStorage.getItem('user'));
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Welcome Back</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Sign in to your account</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="form-error px-4 py-3 rounded-lg border">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-2 form-label">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: 'var(--text-muted)' }} />
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="input"
              placeholder="Enter your email"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-2 form-label">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: 'var(--text-muted)' }} />
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="input"
              placeholder="Enter your password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 hover:opacity-80 transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          ) : (
            'Sign In'
          )}
        </button>

        {/* Debug button */}
        <button
          type="button"
          onClick={debugAuth}
          className="mt-4 w-full px-4 py-2 text-sm border rounded-lg hover:opacity-80 transition-colors"
          style={{ 
            color: 'var(--text-secondary)', 
            borderColor: 'var(--border-primary)',
            backgroundColor: 'var(--bg-tertiary)'
          }}
        >
          🔍 Debug Auth State
        </button>

        <div className="text-center">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Don't have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="font-medium hover:underline transition-colors"
              style={{ color: 'var(--accent-primary)' }}
            >
              Sign up
            </button>
          </p>
        </div>
      </form>
    </div>
  );
};

export default LoginForm; 