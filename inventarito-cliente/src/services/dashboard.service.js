// Contenido COMPLETO y LIMPIO para: inventarito-cliente/src/services/dashboard.service.js

import apiClient from './api';
import authInterceptor from './auth.interceptor';

// Aplicamos el interceptor (añade el token a todas las llamadas)
authInterceptor(apiClient);

// Declaramos 'dashboardService' UNA SOLA VEZ
const dashboardService = {
  
  // --- Para Operador ---
  getOperadorKpis: () => {
    return apiClient.get('/dashboard/operador');
  },
  
  getOperadorAnalytics: () => {
    return apiClient.get('/dashboard/operador/analytics');
  }, // <-- ¡Coma importante!

  // --- Para Docente/Solicitante ---
  getSolicitantePrestamos: () => {
    return apiClient.get('/dashboard/solicitante/prestamos');
  }, // <-- ¡Coma importante!

  // --- Para Admin ---
  getAdminAnalytics: () => {
    // Llama a GET /api/dashboard/admin
    return apiClient.get('/dashboard/admin');
  }
};

export default dashboardService;