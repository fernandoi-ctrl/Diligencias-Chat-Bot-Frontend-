import React, { useState, useEffect, useRef } from 'react';
import './App.css';

const API_URL = 'https://legal-whatsapp-bot-1789.onrender.com/api/admin';

// Recibimos onLogout desde App.jsx
export default function Dashboard({ onLogout }) {
  const [clientes, setClientes] = useState([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const messagesEndRef = useRef(null);

  // Obtenemos el token guardado en el login
  const token = localStorage.getItem('auth_token');
  // Preparamos los headers de autenticación
  const authHeaders = { 'Authorization': `Basic ${token}` };

  // 1. Cargar clientes
  useEffect(() => {
    fetch(`${API_URL}/clientes`, { headers: authHeaders })
      .then(res => {
        if (res.status === 401) { onLogout(); return []; } // Si expira, logout
        return res.ok ? res.json() : [];
      })
      .then(data => setClientes(Array.isArray(data) ? data : []))
      .catch(() => setClientes([]));
  }, []);

  // 2. Cargar mensajes
  useEffect(() => {
    if (!clienteSeleccionado) return;

    const fetchMensajes = () => {
      fetch(`${API_URL}/clientes/${clienteSeleccionado.telefono}/mensajes`, { headers: authHeaders })
        .then(res => res.ok ? res.json() : [])
        .then(data => setMensajes(Array.isArray(data) ? data : []))
        .catch(() => setMensajes([]));
    };

    fetchMensajes();
    const interval = setInterval(fetchMensajes, 3000);
    return () => clearInterval(interval);
  }, [clienteSeleccionado]);

  // Auto-scroll al final
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  // 3. Cambiar Modo IA
  const toggleIA = async () => {
    const nuevoEstado = !clienteSeleccionado.modoIaActivo;
    await fetch(`${API_URL}/clientes/${clienteSeleccionado.telefono}/modo-ia`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify({ activo: nuevoEstado })
    });
    setClientes(clientes.map(c => c.telefono === clienteSeleccionado.telefono ? { ...c, modoIaActivo: nuevoEstado } : c));
    setClienteSeleccionado({ ...clienteSeleccionado, modoIaActivo: nuevoEstado });
  };

  // 4. Enviar mensaje manual
  const enviarMensaje = async (e) => {
    e.preventDefault();
    if (!nuevoMensaje.trim()) return;

    const msgTemp = { id: Date.now(), rol: 'assistant', contenido: nuevoMensaje, fecha: new Date().toISOString() };
    setMensajes(prev => [...prev, msgTemp]);
    setNuevoMensaje('');

    await fetch(`${API_URL}/clientes/${clienteSeleccionado.telefono}/mensajes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify({ texto: msgTemp.contenido })
    });
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h3>Diligencias Bot</h3>
          <button onClick={onLogout} style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
            Salir
          </button>
        </div>
        <div className="chat-list">
          {clientes.map(c => (
            <div
              key={c.id}
              onClick={() => setClienteSeleccionado(c)}
              className={`chat-item ${clienteSeleccionado?.id === c.id ? 'active' : ''}`}
            >
              <div className="chat-info">
                <div className="chat-name">{c.nombre || c.telefono}</div>
                <div className={`chat-status ${c.modoIaActivo ? 'ia-active' : ''}`}>
                  {c.modoIaActivo ? '🤖 IA Activa' : '👤 Modo Manual'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Área Principal */}
      <div className="main-chat">
        {clienteSeleccionado ? (
          <>
            <div className="chat-header">
              <h3>{clienteSeleccionado.nombre || clienteSeleccionado.telefono}</h3>
              <div className="toggle-container">
                <label>Modo IA</label>
                <input type="checkbox" checked={clienteSeleccionado.modoIaActivo} onChange={toggleIA} style={{ cursor: 'pointer', width: '18px', height: '18px' }} />
              </div>
            </div>

            <div className="messages-area">
              {mensajes.map(m => (
                <div key={m.id} className={`message-row ${m.rol}`}>
                  <div className="message-bubble">
                    {m.contenido}
                    <div className="message-time">
                      {new Date(m.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={enviarMensaje} className="input-area">
              <input
                type="text"
                value={nuevoMensaje}
                onChange={e => setNuevoMensaje(e.target.value)}
                placeholder="Escribe un mensaje..."
              />
              <button type="submit">Enviar</button>
            </form>
          </>
        ) : (
          <div className="empty-state">Selecciona un chat para comenzar</div>
        )}
      </div>
    </div>
  );
}