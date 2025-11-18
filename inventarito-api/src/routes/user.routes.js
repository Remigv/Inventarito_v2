// Contenido para: inventarito-api/src/routes/user.routes.js
const express = require('express');
const router = express.Router();

const userController = require('../api/user.controller.js');
const authMiddleware = require('../middleware/auth.middleware.js');
// (En el futuro, añadiríamos un middleware 'isAdmin' para proteger estas rutas)

// CRUD completo para /api/users
router.get('/', [authMiddleware], userController.findAll);
router.get('/:id', [authMiddleware], userController.findOne);
router.post('/', [authMiddleware], userController.create);
router.put('/:id', [authMiddleware], userController.update);
router.delete('/:id', [authMiddleware], userController.remove);

module.exports = router;