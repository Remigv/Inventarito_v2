// Contenido para: inventarito-cliente/src/services/sala.service.js

import apiClient from './api';
import listasService from './listas.service'; // Reusamos el servicio de listas
import authInterceptor from './auth.interceptor';

authInterceptor(apiClient);

const salaService = {
  
  // LEER (READ)
  // Reutilizamos la función que ya teníamos en 'listasService'
  getSalas: () => {
    return listasService.getSalas();
  },
  
  // CREAR (CREATE)
  createSala: (salaData) => {
    // salaData = { nombre_sala: '...' }
    return apiClient.post('/salas', salaData);
  },

  // ACTUALIZAR (UPDATE)
  updateSala: (id, salaData) => {
    return apiClient.put(`/salas/${id}`, salaData);
  },

  // ELIMINAR (DELETE)
  deleteSala: (id) => {
    return apiClient.delete(`/salas/${id}`);
  }
};

export default salaService;