// Contenido COMPLETO y CORREGIDO para: inventarito-cliente/src/main.jsx

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'

import { AuthProvider } from './context/AuthContext'; 
// --- ¡AQUÍ ESTÁ LA RUTA CORREGIDA! ---
import { ThemeProvider } from './context/ThemeContext'; // (Ruta './' correcta)

import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* Envolvemos todo con el ThemeProvider */}
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
)