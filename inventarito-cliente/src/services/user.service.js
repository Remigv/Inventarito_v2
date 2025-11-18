// Contenido para: inventarito-cliente/src/services/user.service.js

import apiClient from './api';
import authInterceptor from './auth.interceptor';

// Aplicamos el interceptor (añade el token a todas las llamadas)
authInterceptor(apiClient);

const userService = {
  
  // GET /api/users
  getUsers: () => {
    return apiClient.get('/users');
  },
  
  // GET /api/users/:id
  getUser: (id) => {
    return apiClient.get(`/users/${id}`);
  },

  // POST /api/users
  createUser: (data) => {
    return apiClient.post('/users', data);
  },

  // PUT /api/users/:id
  updateUser: (id, data) => {
    return apiClient.put(`/users/${id}`, data);
  },

  // DELETE /api/users/:id
  deleteUser: (id) => {
    return apiClient.delete(`/users/${id}`);
  }
};

export default userService;