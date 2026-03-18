import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token'));

  const isAdmin = !!token;

  function login(newToken) {
    localStorage.setItem('admin_token', newToken);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem('admin_token');
    setToken(null);
  }

  function authHeaders() {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  return (
    <AuthContext.Provider value={{ isAdmin, token, login, logout, authHeaders }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
