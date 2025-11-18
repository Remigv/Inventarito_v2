// Contenido COMPLETO para: inventarito-cliente/src/services/solicitud.service.js

import apiClient from './api';
import authInterceptor from './auth.interceptor';

// Aplicamos el interceptor (añade el token a todas las llamadas)
authInterceptor(apiClient);

const solicitudService = {
  
  // --- Para Operadores ---
  getSolicitudesMiInventario: (filtroEstado) => {
    const params = {};
    if (filtroEstado) {
      params.estado = filtroEstado;
    }
    // 'params' se convertirá en ?estado=Pendiente en la URL
    return apiClient.get('/solicitudes/mi-inventario', { params }); 
  },
  getDetallesSolicitud: (idSolicitud) => {
    return apiClient.get(`/solicitudes/detalles/${idSolicitud}`);
  },
  entregarItem: (id_detalle) => {
    return apiClient.put('/solicitudes/entregar', { id_detalle });
  },
  devolverItem: (datos) => {
    return apiClient.put('/solicitudes/devolver', datos);
  },

  // --- Para Docentes/Solicitantes ---
  createSolicitud: (data) => {
    return apiClient.post('/solicitudes', data);
  },

  // --- ¡NUEVA FUNCIÓN AÑADIDA! ---
  getSolicitudesPersonales: () => {
    // Llama a GET /api/solicitudes/personales
    return apiClient.get('/solicitudes/personales');
  }
};

export default solicitudService;