// Contenido para: inventarito-api/src/routes/sala.routes.js
const express = require('express');
const router = express.Router();

const salaController = require('../api/sala.controller.js');
const authMiddleware = require('../middleware/auth.middleware.js');

// Definimos las rutas para /api/salas
// (No necesitamos un GET aquí, porque ya lo tenemos en /api/listas/salas)

// POST /api/salas (para Crear)
router.post('/', [authMiddleware], salaController.create);

// PUT /api/salas/:id (para Actualizar)
router.put('/:id', [authMiddleware], salaController.update);

// DELETE /api/salas/:id (para Eliminar)
router.delete('/:id', [authMiddleware], salaController.remove);

module.exports = router;