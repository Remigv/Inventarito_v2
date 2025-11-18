// Contenido para: inventarito-api/src/api/docente.controller.js

const db = require('../models');
const Docente = db.Docente; // Nuestro modelo 'Docente'
const bcrypt = require('bcryptjs'); // Para hashear contraseñas

// --- 1. OBTENER TODOS LOS DOCENTES ---
exports.findAll = async (req, res) => {
  try {
    const docentes = await Docente.findAll({
      attributes: { exclude: ['contraseña'] }, // No enviar la contraseña
      order: [['apellido', 'ASC']]
    });
    res.status(200).send(docentes);
  } catch (error) {
    res.status(500).send({ message: "Error al obtener docentes: " + error.message });
  }
};

// --- 2. OBTENER UN SOLO DOCENTE (para editar) ---
exports.findOne = async (req, res) => {
  const id = req.params.id;
  try {
    const docente = await Docente.findByPk(id, {
      attributes: { exclude: ['contraseña'] } // No enviar la contraseña
    });
    if (docente) {
      res.status(200).send(docente);
    } else {
      res.status(404).send({ message: "Docente no encontrado." });
    }
  } catch (error) {
    res.status(500).send({ message: "Error al buscar docente: " + error.message });
  }
};

// --- 3. CREAR UN NUEVO DOCENTE ---
exports.create = async (req, res) => {
  const { rut, nombre, email, contrasena } = req.body;

  // Validación
  if (!rut || !nombre || !email || !contrasena) {
    return res.status(400).send({ message: "RUT, Nombre, Email y Contraseña son obligatorios." });
  }

  try {
    const contrasena_hash = bcrypt.hashSync(contrasena, 10);
    
    const newDocente = await Docente.create({
      ...req.body,
      contraseña: contrasena_hash // (con 'ñ')
    });
    res.status(201).send(newDocente);
  } catch (error) {
    res.status(500).send({ message: "Error al crear docente: " + error.message });
  }
};

// --- 4. ACTUALIZAR UN DOCENTE ---
exports.update = async (req, res) => {
  const id = req.params.id;
  const { contrasena } = req.body; // Vemos si el usuario mandó una contraseña nueva

  try {
    const docente = await Docente.findByPk(id);
    if (!docente) {
      return res.status(404).send({ message: "Docente no encontrado." });
    }

    // Lógica de contraseña (si se envía, se hashea; si no, se ignora)
    if (contrasena) {
      req.body.contraseña = bcrypt.hashSync(contrasena, 10);
    } else {
      delete req.body.contraseña; // No actualizar la contraseña
    }

    await docente.update(req.body);
    res.status(200).send(docente);
  } catch (error) {
    res.status(500).send({ message: "Error al actualizar docente: " + error.message });
  }
};

// --- 5. ELIMINAR UN DOCENTE ---
exports.remove = async (req, res) => {
  const id = req.params.id;
  try {
    const docente = await Docente.findByPk(id);
    if (!docente) {
      return res.status(404).send({ message: "Docente no encontrado." });
    }

    await docente.destroy();
    res.status(200).send({ message: "Docente eliminado con éxito." });
  } catch (error) {
    res.status(500).send({ message: "Error al eliminar. ¿Tiene solicitudes asociadas?" });
  }
};