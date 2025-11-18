// Contenido para: inventarito-cliente/src/services/inventario.service.js

import apiClient from './api';
import authInterceptor from './auth.interceptor';

// Aplicamos el interceptor (añade el token a todas las llamadas)
authInterceptor(apiClient);

const inventarioService = {
  
  // GET /api/inventarios
  getInventarios: () => {
    return apiClient.get('/inventarios');
  },
  
  // GET /api/inventarios/:id
  getInventario: (id) => {
    return apiClient.get(`/inventarios/${id}`);
  },

  // POST /api/inventarios
  createInventario: (data) => {
    return apiClient.post('/inventarios', data);
  },

  // PUT /api/inventarios/:id
  updateInventario: (id, data) => {
    return apiClient.put(`/inventarios/${id}`, data);
  },

  // DELETE /api/inventarios/:id
  deleteInventario: (id) => {
    return apiClient.delete(`/inventarios/${id}`);
  }
};

export default inventarioService;