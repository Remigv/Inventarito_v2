// Contenido para: inventarito-api/src/routes/alumno.routes.js
const express = require('express');
const router = express.Router();

const alumnoController = require('../api/alumno.controller.js');
const authMiddleware = require('../middleware/auth.middleware.js');

// Definimos el CRUD completo para /api/alumnos
// Todas las rutas están protegidas

router.get('/', [authMiddleware], alumnoController.findAll);
router.get('/:id', [authMiddleware], alumnoController.findOne);
router.post('/', [authMiddleware], alumnoController.create);
router.put('/:id', [authMiddleware], alumnoController.update);
router.delete('/:id', [authMiddleware], alumnoController.remove);

module.exports = router;