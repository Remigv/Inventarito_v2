// Contenido para: inventarito-api/src/routes/dashboard.routes.js
const express = require('express');
const router = express.Router();

const dashboardController = require('../api/dashboard.controller.js');
const authMiddleware = require('../middleware/auth.middleware.js');

// Definimos la ruta para /api/dashboard

// GET /api/dashboard/operador
// (Trae los KPIs para el operador logueado)
router.get(
  '/operador', 
  [authMiddleware], 
  dashboardController.getOperadorKpis
);

// GET /api/dashboard/operador/analytics
// (Trae los datos para los gráficos del operador)
router.get(
  '/operador/analytics', 
  [authMiddleware], 
  dashboardController.getOperadorAnalytics
);

// GET /api/dashboard/solicitante/prestamos
// (Trae los items retornables "Entregada" del usuario logueado)
router.get(
  '/solicitante/prestamos', 
  [authMiddleware], 
  dashboardController.getSolicitantePrestamos
);

// GET /api/dashboard/admin
// (Trae los KPIs y gráficos para el Super-Admin)
router.get(
  '/admin', 
  [authMiddleware], 
  dashboardController.getAdminAnalytics
);

module.exports = router;