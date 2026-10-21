import React, { useState } from 'react';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Creamos el token básico: base64(user:pass)
    const token = btoa(`${username}:${password}`);

    // Lo guardamos en el navegador
    localStorage.setItem('auth_token', token);

    // Avisamos al componente principal que ya iniciamos sesión
    onLogin();
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f2f5' }}>
      <form onSubmit={handleSubmit} style={{ background: 'white', padding: '40px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '350px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px', color: '#00a884' }}>Diligencias Bot</h2>

        {error && <p style={{ color: 'red', textAlign: 'center', marginBottom: '10px' }}>Credenciales incorrectas</p>}

        <input
          type="text" placeholder="Usuario" value={username} onChange={e => setUsername(e.target.value)}
          style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ccc', borderRadius: '5px' }}
        />
        <input
          type="password" placeholder="Contraseña" value={password} onChange={e => setPassword(e.target.value)}
          style={{ width: '100%', padding: '12px', marginBottom: '20px', border: '1px solid #ccc', borderRadius: '5px' }}
        />

        <button type="submit" style={{ width: '100%', padding: '12px', background: '#00a884', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px', cursor: 'pointer' }}>
          Entrar
        </button>
      </form>
    </div>
  );
}