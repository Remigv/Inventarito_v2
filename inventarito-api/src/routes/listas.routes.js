// Contenido para: inventarito-api/src/routes/listas.routes.js
const express = require('express');
const router = express.Router();

const listasController = require('../api/listas.controller.js');
const authMiddleware = require('../middleware/auth.middleware.js'); // <-- El Guardia

// Definimos las rutas para /api/listas
// Todas estas rutas están protegidas, necesitas estar logueado.

// GET /api/listas/inventarios
router.get('/inventarios', [authMiddleware], listasController.getInventarios);

// GET /api/listas/salas
router.get('/salas', [authMiddleware], listasController.getSalas);

// GET /api/listas/items-por-inventario/:id
router.get('/items-por-inventario/:id', [authMiddleware], listasController.getItemsPorInventario);

// GET /api/listas/solicitantes
router.get('/solicitantes', [authMiddleware], listasController.getSolicitantes);

module.exports = router;