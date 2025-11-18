// Contenido COMPLETO para: inventarito-cliente/src/services/item.service.js

import apiClient from './api';
import authInterceptor from './auth.interceptor';

// Aplicamos el interceptor a nuestro "teléfono" (apiClient)
// (Esto añade el 'accessToken' a CADA solicitud automáticamente)
authInterceptor(apiClient);

// Declaramos 'itemService' UNA SOLA VEZ
const itemService = {
  
  // Llama a GET /api/items/mi-inventario
  getItemsMiInventario: () => {
    return apiClient.get('/items/mi-inventario');
  },
  
  // Llama a POST /api/items
  createItem: (itemData) => {
    return apiClient.post('/items', itemData);
  },

  // Llama a PUT /api/items/:id
  updateItem: (id, itemData) => {
    return apiClient.put(`/items/${id}`, itemData);
  },

  // Llama a DELETE /api/items/:id
  deleteItem: (id) => {
    return apiClient.delete(`/items/${id}`);
  }
};

export default itemService;