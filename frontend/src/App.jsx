import React, { useState } from 'react';
import Dashboard from './Dashboard';
import Login from './component/Login';

export default function App() {
  // Verificamos si ya hay un token guardado
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('auth_token'));

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return <Dashboard onLogout={() => { localStorage.removeItem('auth_token'); setIsAuthenticated(false); }} />;
}
