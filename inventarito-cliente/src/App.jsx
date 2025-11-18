// Contenido COMPLETO Y CORREGIDO para: inventarito-cliente/src/App.jsx

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Importamos nuestros componentes y páginas
import LoginPage from './pages/LoginPage';
import AppLayout from './components/AppLayout';       // El esqueleto (con el menú)
import ProtectedRoute from './components/ProtectedRoute'; // El guardia
import DashboardPage from './pages/DashboardPage';
// Páginas de Operador
import OperadorInventario from './pages/OperadorInventario'; 
import OperadorSolicitudes from './pages/OperadorSolicitudes'; 
import OperadorSalas from './pages/OperadorSalas';
import OperadorCrearSolicitud from './pages/OperadorCrearSolicitud';
import GestionarDocentes from './pages/GestionarDocentes';
import GestionarAlumnos from './pages/GestionarAlumnos'; 
import GestionarAdministrativos from './pages/GestionarAdministrativos'; 
// Páginas de Docente
import CrearSolicitudPage from './pages/CrearSolicitudPage'; 
import MisSolicitudesPage from './pages/MisSolicitudesPage'; 
// Páginas de Admin
import GestionarCuentas from './pages/GestionarCuentas';
import GestionarInventarios from './pages/GestionarInventarios';



// --- Componente Guardia de Login ---
function LoginRoute() {
  const { isAuth } = useAuth();
  if (isAuth) {
    return <Navigate to="/" replace />; 
  }
  return <LoginPage />;
}

// --- Componente Principal de la App ---
function App() {
  return (
    <Routes>
      {/* --- RUTA PÚBLICA --- */}
      <Route path="/login" element={<LoginRoute />} />
      
      {/* ======================================================= */}
      {/* --- ¡ESTA ES LA LÓGICA ESTRUCTURAL CORRECTA! --- */}
      {/* ======================================================= */}
      
      {/* 1. Un "Grupo" de rutas es envuelto por el "Guardia" (<ProtectedRoute>) */}
      <Route 
        element={<ProtectedRoute />}
      >
        {/* 2. Si el Guardia te deja pasar, se activa la ruta "Padre" (path="/")
               que renderiza el "Esqueleto" (<AppLayout>) */}
        <Route path="/" element={<AppLayout />}>
        
          {/* 3. Estas rutas "Hijas" se renderizarán DENTRO del <Outlet/> 
                 de AppLayout, MANTENIENDO ASÍ LA BARRA LATERAL */}
          
          <Route index element={<Navigate to="dashboard" />} />
          <Route path="dashboard" element={<DashboardPage />} />
          
          {/* --- Rutas de Operador --- */}
          <Route path="gestionar-items" element={<OperadorInventario />} />
          <Route path="gestionar-solicitudes" element={<OperadorSolicitudes />} />
          <Route path="gestionar-salas" element={<OperadorSalas />} />
          <Route path="crear-solicitud-operador" element={<OperadorCrearSolicitud />} />
          <Route path="gestionar-docentes" element={<GestionarDocentes />} />
          <Route path="gestionar-alumnos" element={<GestionarAlumnos />} />
          <Route path="gestionar-administrativos" element={<GestionarAdministrativos />} />
          
          {/* --- Rutas de Docente --- */}
          <Route path="crear-solicitud" element={<CrearSolicitudPage />} />
          <Route path="mis-solicitudes" element={<MisSolicitudesPage />} />
          
          {/* --- Rutas de Admin --- */}
          <Route path="gestionar-cuentas" element={<GestionarCuentas />} />
          <Route path="gestionar-inventarios" element={<GestionarInventarios />} />

        </Route> {/* Cierre de la ruta del Esqueleto */}
        
      </Route> {/* Cierre del Guardia */}

      {/* --- RUTA 404 (Cualquier otra cosa) --- */}
      <Route path="*" element={<h1>404: Página no encontrada</h1>} />
    </Routes>
  );
}

export default App;