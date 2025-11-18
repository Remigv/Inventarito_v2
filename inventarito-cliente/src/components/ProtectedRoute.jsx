// Contenido para: inventarito-cliente/src/components/ProtectedRoute.jsx

import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute() {
  const { isAuth } = useAuth(); // Obtenemos el booleano 'isAuth' del cerebro

  if (!isAuth) {
    // Si isAuth es 'false', redirige al usuario a /login
    return <Navigate to="/login" replace />;
  }

  // Si isAuth es 'true', React Router renderizará las "rutas hijas"
  // (es decir, el <AppLayout> y todas sus páginas)
  return <Outlet />;
}

export default ProtectedRoute;