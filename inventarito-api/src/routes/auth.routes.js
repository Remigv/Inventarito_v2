const express = require('express');
const router = express.Router();

// Importamos el "controlador" (el cerebro) que crearemos en el siguiente paso
const authController = require('../api/auth.controller.js');

// Definimos la ruta para el login
// Cuando alguien haga un POST a /api/auth/login, se ejecutará la función 'login'
router.post('/login', authController.login);

// (Aquí también pondríamos /register, /forgot-password, etc.)

module.exports = router;