// Contenido para: inventarito-api/src/routes/item.routes.js
const express = require('express');
const router = express.Router();

const itemController = require('../api/item.controller.js');
const authMiddleware = require('../middleware/auth.middleware.js'); // Importamos al Guardia

// Definimos las rutas para /api/items

// GET /api/items/mi-inventario
// ¡Ruta PROTEGIDA!
router.get(
  '/mi-inventario', 
  authMiddleware, // <-- ¡CORREGIDO! (Sin corchetes)
  itemController.findAllByInventario
);

// POST /api/items
// ¡Ruta PROTEGIDA!
router.post(
  '/',
  authMiddleware, // <-- ¡CORREGIDO! (Sin corchetes)
  itemController.create
);

// PUT /api/items/:id (para Actualizar)
// ¡Ruta PROTEGIDA!
router.put(
  '/:id',
  authMiddleware, // <-- El Guardia
  itemController.update
);

// DELETE /api/items/:id (para Eliminar)
// ¡Ruta PROTEGIDA!
router.delete(
  '/:id',
  authMiddleware, // <-- El Guardia
  itemController.remove
);

module.exports = router;