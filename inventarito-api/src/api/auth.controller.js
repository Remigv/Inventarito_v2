// Contenido CORREGIDO para: inventarito-api/src/api/auth.controller.js

const db = require('../models');
const User = db.User; // Modelo tb_users (Admin/Operador)
const Docente = db.Docente; // Modelo tb_docentes
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

exports.login = async (req, res) => {
  try {
    const { email, contrasena } = req.body;

    // --- ¡LÓGICA UNIFICADA! ---
    
    let user = null;
    let userType = null;
    let passwordInDb = null;
    let userData = {};

    // 1. Buscar primero en tb_users (Admins/Operadores)
    const adminOrOperador = await User.findOne({ where: { email: email } });
    
    if (adminOrOperador) {
      user = adminOrOperador;
      userType = user.cargo; // 'admin' u 'operador'
      passwordInDb = user.contrasena; // (con 'n')
      
      // Datos que devolveremos
      userData = {
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        cargo: user.cargo,
        inventarioId: user.inventario_id // (Solo para operadores)
      };

    } else {
      // 2. Si no lo encuentra, buscar en tb_docentes
      const docente = await Docente.findOne({ where: { email: email } });
      
      if (docente) {
        user = docente;
        userType = 'docente';
        passwordInDb = user.contraseña; // (con 'ñ')
        
        // Datos que devolveremos
        userData = {
          id: user.id,
          nombre: user.nombre,
          apellido: user.apellido,
          email: user.email,
          cargo: 'docente', // Asignamos el cargo manualmente
          departamento: user.departamento
        };
      }
    }

    // 3. Si no se encontró en NINGUNA tabla
    if (!user) {
      return res.status(404).send({ message: 'Usuario no encontrado.' });
    }

    // 4. Comparar la contraseña (con 'contrasena' o 'contraseña' según el caso)
    const passwordIsValid = bcrypt.compareSync(
      contrasena,   // La que envía el usuario
      passwordInDb  // La que encontramos en la BD
    );

    if (!passwordIsValid) {
      return res.status(401).send({
        accessToken: null,
        message: 'Contraseña incorrecta.'
      });
    }

    // 5. ¡ÉXITO! Creamos el Token con los datos unificados
    const token = jwt.sign(
      userData, // El payload del token ahora tiene todos los datos
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // 6. Devolver el token Y los datos del usuario
    res.status(200).send({
      ...userData, // Devolvemos todos los datos del usuario
      accessToken: token
    });

  } catch (error) {
    res.status(500).send({ message: 'Error en el servidor: ' + error.message });
  }
};