// src/services/api.js

import axios from 'axios';

// Creamos una "instancia" de axios con la URL base de nuestra API
const apiClient = axios.create({
  baseURL: 'http://10.192.140.85:8080/api', // Esta es la API de Node.js
  headers: {
    'Content-Type': 'application/json',
  },
});

export default apiClient;