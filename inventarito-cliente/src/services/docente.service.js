// Contenido para: inventarito-cliente/src/services/docente.service.js

import apiClient from './api';
import authInterceptor from './auth.interceptor';

// Aplicamos el interceptor (añade el token a todas las llamadas)
authInterceptor(apiClient);

const docenteService = {
  
  // GET /api/docentes
  getDocentes: () => {
    return apiClient.get('/docentes');
  },
  
  // GET /api/docentes/:id
  getDocente: (id) => {
    return apiClient.get(`/docentes/${id}`);
  },

  // POST /api/docentes
  createDocente: (data) => {
    return apiClient.post('/docentes', data);
  },

  // PUT /api/docentes/:id
  updateDocente: (id, data) => {
    return apiClient.put(`/docentes/${id}`, data);
  },

  // DELETE /api/docentes/:id
  deleteDocente: (id) => {
    return apiClient.delete(`/docentes/${id}`);
  }
};

export default docenteService;