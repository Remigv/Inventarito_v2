// Contenido para: inventarito-cliente/src/services/alumno.service.js

import apiClient from './api';
import authInterceptor from './auth.interceptor';

// Aplicamos el interceptor (añade el token a todas las llamadas)
authInterceptor(apiClient);

const alumnoService = {
  
  // GET /api/alumnos
  getAlumnos: () => {
    return apiClient.get('/alumnos');
  },
  
  // GET /api/alumnos/:id
  getAlumno: (id) => {
    return apiClient.get(`/alumnos/${id}`);
  },

  // POST /api/alumnos
  createAlumno: (data) => {
    return apiClient.post('/alumnos', data);
  },

  // PUT /api/alumnos/:id
  updateAlumno: (id, data) => {
    return apiClient.put(`/alumnos/${id}`, data);
  },

  // DELETE /api/alumnos/:id
  deleteAlumno: (id) => {
    return apiClient.delete(`/alumnos/${id}`);
  }
};

export default alumnoService;