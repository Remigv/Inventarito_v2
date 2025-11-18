// Contenido para: inventarito-api/src/api/sala.controller.js

const db = require('../models');
const Sala = db.Sala; // Nuestro modelo 'Sala'

// --- 1. CREAR UNA NUEVA SALA ---
exports.create = async (req, res) => {
  const { nombre_sala } = req.body;
  if (!nombre_sala) {
    return res.status(400).send({ message: "El nombre de la sala es obligatorio." });
  }

  try {
    const newSala = await Sala.create({ nombre_sala });
    res.status(201).send(newSala);
  } catch (error) {
    res.status(500).send({ message: "Error al crear la sala: " + error.message });
  }
};

// --- 2. ACTUALIZAR UNA SALA ---
exports.update = async (req, res) => {
  const salaId = req.params.id; // El ID viene de la URL (ej. /api/salas/5)
  const { nombre_sala } = req.body;

  try {
    const sala = await Sala.findByPk(salaId);
    if (!sala) {
      return res.status(404).send({ message: "Sala no encontrada." });
    }

    sala.nombre_sala = nombre_sala;
    await sala.save();
    
    res.status(200).send(sala);
  } catch (error) {
    res.status(500).send({ message: "Error al actualizar la sala: " + error.message });
  }
};

// --- 3. ELIMINAR UNA SALA ---
exports.remove = async (req, res) => {
  const salaId = req.params.id;

  try {
    const sala = await Sala.findByPk(salaId);
    if (!sala) {
      return res.status(404).send({ message: "Sala no encontrada." });
    }

    await sala.destroy();
    res.status(200).send({ message: "Sala eliminada con éxito." });
  } catch (error) {
    // Error común: La sala está en una solicitud (Foreign Key)
    res.status(500).send({ message: "Error al eliminar la sala. ¿Está en uso en una solicitud?" });
  }
};