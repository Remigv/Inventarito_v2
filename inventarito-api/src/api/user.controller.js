// Contenido para: inventarito-api/src/api/user.controller.js

const db = require('../models');
const User = db.User; // El modelo tb_users
const bcrypt = require('bcryptjs');

// --- 1. OBTENER TODOS (Admins y Operadores) ---
exports.findAll = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['contrasena'] }, // ¡Nunca enviar la contraseña!
      order: [['cargo', 'ASC'], ['nombre', 'ASC']]
    });
    res.status(200).send(users);
  } catch (error) {
    res.status(500).send({ message: "Error al obtener usuarios: " + error.message });
  }
};

// --- 2. OBTENER UNO (para editar) ---
exports.findOne = async (req, res) => {
  const id = req.params.id;
  try {
    const user = await User.findByPk(id, {
      attributes: { exclude: ['contrasena'] }
    });
    if (user) {
      res.status(200).send(user);
    } else {
      res.status(404).send({ message: "Usuario no encontrado." });
    }
  } catch (error) {
    res.status(500).send({ message: "Error al buscar usuario: " + error.message });
  }
};

// --- 3. CREAR UNO ---
exports.create = async (req, res) => {
  const { nombre, email, cargo, contrasena } = req.body;
  if (!nombre || !email || !cargo || !contrasena) {
    return res.status(400).send({ message: "Todos los campos son obligatorios." });
  }
  try {
    const contrasena_hash = bcrypt.hashSync(contrasena, 10);
    const newUser = await User.create({
      ...req.body,
      contrasena: contrasena_hash
    });
    res.status(201).send(newUser);
  } catch (error) {
    res.status(500).send({ message: "Error al crear usuario: " + error.message });
  }
};

// --- 4. ACTUALIZAR UNO ---
exports.update = async (req, res) => {
  const id = req.params.id;
  const { contrasena } = req.body;
  try {
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).send({ message: "Usuario no encontrado." });
    }
    
    // Lógica de contraseña
    if (contrasena) {
      req.body.contrasena = bcrypt.hashSync(contrasena, 10);
    } else {
      delete req.body.contrasena; // No actualizar
    }

    await user.update(req.body);
    res.status(200).send(user);
  } catch (error) {
    res.status(500).send({ message: "Error al actualizar usuario: " + error.message });
  }
};

// --- 5. ELIMINAR UNO ---
exports.remove = async (req, res) => {
  const id = req.params.id;
  // Seguridad: El admin no puede borrarse a sí mismo
  if (req.userId == id) {
    return res.status(403).send({ message: "No puedes eliminar tu propia cuenta." });
  }
  try {
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).send({ message: "Usuario no encontrado." });
    }
    await user.destroy();
    res.status(200).send({ message: "Usuario eliminado con éxito." });
  } catch (error) {
    res.status(500).send({ message: "Error al eliminar usuario." });
  }
};