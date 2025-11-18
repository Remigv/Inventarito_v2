// Contenido para: inventarito-api/src/routes/docente.routes.js
const express = require('express');
const router = express.Router();

const docenteController = require('../api/docente.controller.js');
const authMiddleware = require('../middleware/auth.middleware.js');

// Definimos el CRUD completo para /api/docentes
// Todas las rutas están protegidas por el Guardia (authMiddleware)

// GET /api/docentes (Leer Todos)
router.get('/', [authMiddleware], docenteController.findAll);

// GET /api/docentes/:id (Leer Uno)
router.get('/:id', [authMiddleware], docenteController.findOne);

// POST /api/docentes (Crear)
router.post('/', [authMiddleware], docenteController.create);

// PUT /api/docentes/:id (Actualizar)
router.put('/:id', [authMiddleware], docenteController.update);

// DELETE /api/docentes/:id (Eliminar)
router.delete('/:id', [authMiddleware], docenteController.remove);

module.exports = router;