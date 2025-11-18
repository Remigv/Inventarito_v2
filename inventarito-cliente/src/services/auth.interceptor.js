// Contenido para: inventarito-cliente/src/services/auth.interceptor.js
// Este script es un "ayudante" para axios

const authInterceptor = (apiClient) => {
  apiClient.interceptors.request.use(
    (config) => {
      // 1. Lee el usuario (con el token) desde localStorage
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        const token = user?.accessToken;
        
        // 2. Si el token existe, lo añade al header de la solicitud
        if (token) {
          // El estándar es 'Authorization', pero 'x-access-token' (que usamos) también es común
          config.headers['x-access-token'] = token;
        }
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );
};

export default authInterceptor;