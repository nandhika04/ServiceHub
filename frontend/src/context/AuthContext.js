import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';


const AuthContext = createContext();


export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

axios.defaults.withCredentials = true;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get(`${API}/auth/me`,
           {
        withCredentials: true,
      });
        setUser(response.data);
      } catch (e) {
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`);
      setUser(response.data);
    } catch (error) {
     
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API}/auth/login`, { email, password },
         {
    withCredentials: true,
  }
      );
      const { user: userData } = response.data;
      setUser(userData);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Login failed' 
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${API}/auth/register`, userData,
        {
        withCredentials: true,
      });
      const { user: newUser } = response.data;
      setUser(newUser);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Registration failed' 
      };
    }
  };

  const logout = async () => {
  try {
    await axios.post(`${API}/auth/logout`, {}, 
      {
        withCredentials: true,
      }
    );
  } catch {}

  setUser(null);
};

const updateUser = (updatedUser) => {
  setUser(updatedUser);
};

const updateProfile = async (profile) => {
  const response = await axios.put(
    `${API}/auth/profile`,
    profile,
    {
        withCredentials: true,
      }
  );

  return response.data.user;
};

const value = {
  user,
  login,
  register,
  logout,
  loading,
  updateUser,
  updateProfile
};

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
