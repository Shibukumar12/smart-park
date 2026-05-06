import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('sps_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await API.post('/auth/login', { email, password });
      
      const userData = {
        ...data.user,
        avatar: `https://api.dicebear.com/8.x/initials/svg?seed=${data.user.email}`,
      };
      
      setUser(userData);
      localStorage.setItem('sps_user', JSON.stringify(userData));
      localStorage.setItem('sps_token', data.token);
      return userData;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed';
    }
  };

  const register = async (name, email, password) => {
    try {
      await API.post('/auth/register', { name, email, password });
      // After registration, we can either auto-login or ask them to login.
      // For simplicity, let's just log them in after registration.
      return await login(email, password);
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed';
    }
  };

  const updateUser = async (profileData) => {
    try {
      const { data } = await API.put('/users/profile', profileData);
      const updatedUser = {
        ...user,
        ...data.user,
        phone: profileData.phone || data.user.phone,
        countryCode: profileData.countryCode || data.user.countryCode,
        avatar: data.user.avatar || user.avatar
      };
      setUser(updatedUser);
      localStorage.setItem('sps_user', JSON.stringify(updatedUser));
      return updatedUser;
    } catch (error) {
      throw error.response?.data?.message || 'Update failed';
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('sps_user');
    localStorage.removeItem('sps_token');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
