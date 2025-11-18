// Contenido para: inventarito-api/src/routes/inventario.routes.js
const express = require('express');
const router = express.Router();

const inventarioController = require('../api/inventario.controller.js');
const authMiddleware = require('../middleware/auth.middleware.js');
// (Idealmente, aquí iría un middleware 'isAdmin' para máxima seguridad)

// Definimos el CRUD completo para /api/inventarios
router.get('/', [authMiddleware], inventarioController.findAll);
router.get('/:id', [authMiddleware], inventarioController.findOne);
router.post('/', [authMiddleware], inventarioController.create);
router.put('/:id', [authMiddleware], inventarioController.update);
router.delete('/:id', [authMiddleware], inventarioController.remove);

module.exports = router;