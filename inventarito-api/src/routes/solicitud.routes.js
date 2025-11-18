// Contenido para: inventarito-api/src/routes/solicitud.routes.js
const express = require('express');
const router = express.Router();

const solicitudController = require('../api/solicitud.controller.js');
const authMiddleware = require('../middleware/auth.middleware.js'); // <-- El Guardia

// Definimos las rutas para /api/solicitudes

// GET /api/solicitudes/mi-inventario
// (Trae todas las solicitudes del inventario del operador)
router.get(
  '/mi-inventario', 
  [authMiddleware], 
  solicitudController.findAllByInventario
);

// GET /api/solicitudes/detalles/:id
// (Trae los items de UNA solicitud)
router.get(
  '/detalles/:id',
  [authMiddleware],
  solicitudController.findDetallesById
);

// (Aquí pondremos las rutas POST/PUT para entregar y devolver)

router.post(
  '/',
  [authMiddleware], // <-- El Guardia
  solicitudController.create
);

// PUT /api/solicitudes/entregar
// (Para marcar un item como 'Entregada')
router.put(
  '/entregar',
  [authMiddleware], // <-- El Guardia
  solicitudController.entregarItem
);

// PUT /api/solicitudes/devolver
// (Para marcar un item como 'Devuelto' y retornar stock)
router.put(
  '/devolver',
  [authMiddleware], // <-- El Guardia
  solicitudController.devolverItem
);

// (Trae todas las solicitudes del usuario logueado (Docente/Alumno))
router.get(
  '/personales', 
  [authMiddleware], 
  solicitudController.findMisSolicitudes
);

module.exports = router;