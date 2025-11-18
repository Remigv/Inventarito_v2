// Contenido para: inventarito-cliente/src/services/administrativo.service.js

import apiClient from './api';
import authInterceptor from './auth.interceptor';

// Aplicamos el interceptor (añade el token a todas las llamadas)
authInterceptor(apiClient);

const administrativoService = {
  
  // GET /api/administrativos
  getAdministrativos: () => {
    return apiClient.get('/administrativos');
  },
  
  // GET /api/administrativos/:id
  getAdministrativo: (id) => {
    return apiClient.get(`/administrativos/${id}`);
  },

  // POST /api/administrativos
  createAdministrativo: (data) => {
    return apiClient.post('/administrativos', data);
  },

  // PUT /api/administrativos/:id
  updateAdministrativo: (id, data) => {
    return apiClient.put(`/administrativos/${id}`, data);
  },

  // DELETE /api/administrativos/:id
  deleteAdministrativo: (id) => {
    return apiClient.delete(`/administrativos/${id}`);
  }
};

export default administrativoService;