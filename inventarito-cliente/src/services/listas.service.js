// Contenido COMPLETO y LIMPIO para: inventarito-cliente/src/services/listas.service.js

import apiClient from './api';
import authInterceptor from './auth.interceptor';

// Aplicamos el interceptor (añade el token a todas las llamadas)
authInterceptor(apiClient);

// Declaramos 'listasService' UNA SOLA VEZ
const listasService = {
  
  // Llama a GET /api/listas/inventarios
  getInventarios: () => {
    return apiClient.get('/listas/inventarios');
  },
  
  // Llama a GET /api/listas/salas
  getSalas: () => {
    return apiClient.get('/listas/salas');
  },

  // Llama a GET /api/listas/items-por-inventario/:id
  getItemsPorInventario: (idInventario) => {
    return apiClient.get(`/listas/items-por-inventario/${idInventario}`);
  },

  // Llama a GET /api/listas/solicitantes
  getSolicitantes: () => {
    return apiClient.get('/listas/solicitantes');
  }
};

export default listasService;