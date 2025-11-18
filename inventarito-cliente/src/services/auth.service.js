// src/services/auth.service.js

import apiClient from './api'; // Importamos nuestro "teléfono"

const authService = {
  
  // Función de Login
  login: (email, contrasena) => {
    return apiClient.post('/auth/login', {
      email,
      contrasena,
    });
  },

  // (Aquí añadiremos 'logout' y 'register' en el futuro)
  // logout: () => { ... }

};

export default authService;