// src/middleware/auth.middleware.js

const jwt = require('jsonwebtoken');
require('dotenv').config();
const secret = process.env.JWT_SECRET;

const authMiddleware = (req, res, next) => {
  // 1. Busca el token en el 'header' de la solicitud
  let token = req.headers['x-access-token'] || req.headers['authorization'];

  if (!token) {
    return res.status(403).send({ message: 'No se proveyó un token.' });
  }

  // Limpia el token si viene con "Bearer "
  if (token.startsWith('Bearer ')) {
    token = token.slice(7, token.length);
  }

  // 2. Verifica el token
  jwt.verify(token, secret, (err, decoded) => {
    if (err) {
      return res.status(401).send({ message: '¡No autorizado! Token inválido.' });
    }

    // 3. ¡ÉXITO! El token es válido.
    // Guardamos los datos del usuario en 'req' para que las rutas los usen
    req.userId = decoded.id;
    req.userCargo = decoded.cargo;
    req.userInventarioId = decoded.inventarioId;
    
    // 4. Deja pasar la solicitud al siguiente paso (el controlador)
    next(); 
  });
};

module.exports = authMiddleware;