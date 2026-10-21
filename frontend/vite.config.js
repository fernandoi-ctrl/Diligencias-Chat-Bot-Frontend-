import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: true // Para que funcione en local mientras pruebas
      },
      manifest: {
        name: 'Diligencias Bot Admin',
        short_name: 'Diligencias',
        description: 'Panel de administración para el bot de WhatsApp',
        theme_color: '#00a884', // El verde de WhatsApp que usamos en el CSS
        background_color: '#efeae2',
        display: 'standalone', // Hace que se vea como app nativa (sin barra de navegador)
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
});