import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);

  // Set default axios base URL if needed, or rely on Vite proxy
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const res = await axios.get(`${API_URL}/api/auth/profile`);
          if (res.data.success) {
            setUser(res.data.data);
          }
        } catch (error) {
          console.error('Failed to fetch user profile:', error.message);
          logout();
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, { email, password });
      if (res.data.success) {
        const userData = res.data.data;
        localStorage.setItem('token', userData.token);
        setToken(userData.token);
        setUser(userData);
        axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please check your credentials.'
      };
    }
  };

  const register = async (userData) => {
    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, userData);
      if (res.data.success) {
        const data = res.data.data;
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data);
        axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed. Please check details.'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  const updateAvailability = async (isAvailable) => {
    try {
      const res = await axios.put(`${API_URL}/api/auth/availability`, { isAvailable });
      if (res.data.success) {
        setUser((prev) => ({ ...prev, isAvailable: res.data.data.isAvailable }));
        return { success: true };
      }
    } catch (error) {
      console.error('Error toggling availability:', error.message);
      return { success: false };
    }
  };

  const updateLocation = async (coordinates, address) => {
    try {
      const res = await axios.put(`${API_URL}/api/auth/location`, { coordinates, address });
      if (res.data.success) {
        setUser((prev) => ({ ...prev, location: res.data.data.location }));
        return { success: true };
      }
    } catch (error) {
      console.error('Error updating location:', error.message);
      return { success: false };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        updateAvailability,
        updateLocation
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
