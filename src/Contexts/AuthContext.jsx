// Contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Admin credentials
  const ADMIN_CREDENTIALS = {
    email: 'admin@gmail.com',
    password: 'admin123'
  };

  // Check if user is logged in on app start
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error parsing saved user data:', error);
        localStorage.removeItem('currentUser');
      }
    }
    setLoading(false);
  }, []);

  // Login function
  const login = async (email, password) => {
    try {
      if (!email || !password) {
        throw new Error('Please enter both email and password.');
      }

      // Check if admin
      if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
        const userData = {
          email: email,
          role: 'admin',
          name: 'Administrator',
          id: 'admin_001',
          loginTime: new Date().toISOString()
        };

        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem('currentUser', JSON.stringify(userData));
        return { success: true, user: userData };
      } else {
        // For demo purposes, any other email/password combination creates a regular user
        // In a real app, you'd validate against a database
        const userData = {
          email: email,
          role: 'user',
          name: email.split('@')[0],
          id: `user_${Date.now()}`,
          loginTime: new Date().toISOString()
        };

        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem('currentUser', JSON.stringify(userData));
        return { success: true, user: userData };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // Register function
  const register = async (email, password, name) => {
    try {
      if (!email || !password || !name) {
        throw new Error('Please fill in all fields.');
      }

      // Check if user already exists (in a real app, you'd check the database)
      const existingUser = localStorage.getItem(`user_${email}`);
      if (existingUser) {
        throw new Error('User already exists with this email.');
      }

      const userData = {
        email: email,
        role: 'user',
        name: name,
        id: `user_${Date.now()}`,
        loginTime: new Date().toISOString()
      };

      // Save user data (in a real app, you'd save to database)
      localStorage.setItem(`user_${email}`, JSON.stringify(userData));
      
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('currentUser', JSON.stringify(userData));
      
      return { success: true, user: userData };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // Logout function
  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  // Update user profile
  const updateProfile = (updatedData) => {
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    return { success: true, user: updatedUser };
  };

  // Check if user is admin
  const isAdmin = () => {
    return user?.role === 'admin';
  };

  // Check if user has specific permission
  const hasPermission = (permission) => {
    if (user?.role === 'admin') return true;
    // Add more role-based permissions here
    return false;
  };

  const value = {
    isAuthenticated,
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    isAdmin,
    hasPermission
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};