import React, { useState, useEffect, useRef } from 'react';
import './App.css';

const API_URL = 'https://legal-whatsapp-bot-1789.onrender.com/api/admin';

// Función para generar un color aleatorio basado en el nombre
const stringToColor = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
  return '#' + '00000'.substring(0, 6 - c.length) + c;
};

// Función para formatear el teléfono (ej. 5214491234567 -> +52 1 449 123 4567)
const formatPhone = (phone) => {
  if (!phone) return '';
  // Si es un número mexicano de 13 dígitos (52 + 1 + 10 dígitos)
  if (phone.length === 13) {
    return `+${phone.slice(0, 2)} ${phone.slice(2, 3)} ${phone.slice(3, 6)} ${phone.slice(6, 9)} ${phone.slice(9)}`;
  }
  return `+${phone}`;
};
// Componente de Avatar
const Avatar = ({ nombre, telefono, size = 49 }) => {
  const initial = nombre ? nombre.charAt(0).toUpperCase() : null;
  const bgColor = nombre ? stringToColor(nombre) : '#dfe5e7';

  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      backgroundColor: bgColor, color: 'white',
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      fontSize: size * 0.4, fontWeight: 'bold', marginRight: '15px',
      flexShrink: 0
    }}>
      {initial ? initial : (
        // SVG del icono de persona anónima de WhatsApp
        <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6} fill="#8696a0">
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path>
        </svg>
      )}
    </div>
  );
};

export default function Dashboard({ onLogout }) {
  const [clientes, setClientes] = useState([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const messagesEndRef = useRef(null);

  const token = localStorage.getItem('auth_token');
  const authHeaders = { 'Authorization': `Basic ${token}` };

  useEffect(() => {
    fetch(`${API_URL}/clientes`, { headers: authHeaders })
      .then(res => res.ok ? res.json() : [])
      .then(data => setClientes(Array.isArray(data) ? data : []))
      .catch(() => setClientes([]));
  }, []);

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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  const toggleIA = async () => {
    const nuevoEstado = !clienteSeleccionado.modoIaActivo;
    await fetch(`${API_URL}/clientes/${clienteSeleccionado.telefono}/modo-ia`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify({ activo: nuevoEstado })
    });
    setClientes(clientes.map(c => c.telefono === clienteSeleccionado.telefono ? { ...c, modoIaActivo: nuevoEstado } : c));
    setClienteSeleccionado({ ...clienteSeleccionado, modoIaActivo: nuevoEstado });
  };

  const enviarMensaje = async (e) => {
    e.preventDefault();
    if (!nuevoMensaje.trim()) return;

    const msgTemp = { id: Date.now(), rol: 'assistant', contenido: nuevoMensaje, fecha: new Date().toISOString() };
    setMensajes(prev => [...prev, msgTemp]);
    setNuevoMensaje('');

    await fetch(`${API_URL}/clientes/${clienteSeleccionado.telefono}/mensajes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify({ texto: msgTemp.contenido })
    });
  };

  return (
    <>
      <div className="app-container">
        {/* Sidebar */}
        <div className="sidebar">
          <div className="sidebar-header">
            <h3>Diligencias Bot</h3>
            <button onClick={onLogout} className="logout-btn">Salir</button>
          </div>
          <div className="chat-list">
            {clientes.map(c => (
              <div
                key={c.id}
                onClick={() => setClienteSeleccionado(c)}
                className={`chat-item ${clienteSeleccionado?.id === c.id ? 'active' : ''}`}
              >
                <Avatar nombre={c.nombre} telefono={c.telefono} />
                <div className="chat-info">
                  {/* Nombre en la primera línea */}
                  <div className="chat-name">{c.nombre || 'Sin nombre'}</div>
                  {/* Número en la segunda línea (en gris) */}
                  <div style={{ fontSize: '13px', color: '#667781', marginBottom: '2px' }}>
                    {formatPhone(c.telefono)}
                  </div>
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
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar nombre={clienteSeleccionado.nombre} telefono={clienteSeleccionado.telefono} size={40} />
                  <div>
                    <h3 style={{ margin: 0 }}>{clienteSeleccionado.nombre || 'Sin nombre'}</h3>
                    <span style={{ fontSize: '13px', color: '#667781' }}>{formatPhone(clienteSeleccionado.telefono)}</span>
                  </div>
                </div>

                <div className="messages-area">
                  {mensajes.map(m => (
                    <div key={m.id} className={`message-row ${m.rol}`}>
                      <div className="message-bubble">
                        {m.contenido}
                        <div className="message-time">
                          {new Date(m.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {/* Doble check azul simulado */}
                          {m.rol === 'assistant' && <span className="check-marks"> ✓✓</span>}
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
                  <button type="submit">
                    {/* Ícono de enviar de WhatsApp */}
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="white">
                      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path>
                    </svg>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <h2>WhatsApp Web</h2>
              <p>Selecciona un chat para comenzar</p>
            </div>
          )
          }
        </div>
      </div>
    </>
  );
}