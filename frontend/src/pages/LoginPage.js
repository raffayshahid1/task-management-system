import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { isAuthenticated } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ 
      background: isDark 
        ? 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)'
        : 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)'
    }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Task Manager</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Organize your life, one task at a time</p>
          
          {/* Theme toggle button */}
          <button 
            onClick={toggleTheme} 
            className="mt-4 p-2 rounded-lg hover:bg-opacity-80 transition-colors duration-200" 
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
            title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
          >
            {isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>

        <div className="card p-8">
          {isLogin ? (
            <LoginForm onSwitchToRegister={() => setIsLogin(false)} />
          ) : (
            <RegisterForm onSwitchToLogin={() => setIsLogin(true)} />
          )}
        </div>

        <div className="text-center mt-6">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            © 2025 Task Management System. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage; 