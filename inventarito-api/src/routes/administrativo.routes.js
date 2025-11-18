// Contenido para: inventarito-api/src/routes/administrativo.routes.js
const express = require('express');
const router = express.Router();

const administrativoController = require('../api/administrativo.controller.js');
const authMiddleware = require('../middleware/auth.middleware.js');

// Definimos el CRUD completo para /api/administrativos
router.get('/', [authMiddleware], administrativoController.findAll);
router.get('/:id', [authMiddleware], administrativoController.findOne);
router.post('/', [authMiddleware], administrativoController.create);
router.put('/:id', [authMiddleware], administrativoController.update);
router.delete('/:id', [authMiddleware], administrativoController.remove);

module.exports = router;