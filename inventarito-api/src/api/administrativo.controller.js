// Contenido para: inventarito-api/src/api/administrativo.controller.js

const db = require('../models');
const Administrativo = db.Administrativo; // Nuestro modelo 'Administrativo'

// --- 1. OBTENER TODOS ---
exports.findAll = async (req, res) => {
  try {
    const registros = await Administrativo.findAll({
      order: [['apellido', 'ASC']]
    });
    res.status(200).send(registros);
  } catch (error) {
    res.status(500).send({ message: "Error al obtener registros: " + error.message });
  }
};

// --- 2. OBTENER UNO (para editar) ---
exports.findOne = async (req, res) => {
  const id = req.params.id;
  try {
    const registro = await Administrativo.findByPk(id);
    if (registro) {
      res.status(200).send(registro);
    } else {
      res.status(404).send({ message: "Registro no encontrado." });
    }
  } catch (error) {
    res.status(500).send({ message: "Error al buscar registro: " + error.message });
  }
};

// --- 3. CREAR UNO ---
exports.create = async (req, res) => {
  const { rut, nombre, area } = req.body;

  if (!rut || !nombre || !area) {
    return res.status(400).send({ message: "RUT, Nombre y Área son obligatorios." });
  }

  try {
    const newRegistro = await Administrativo.create(req.body);
    res.status(201).send(newRegistro);
  } catch (error) {
    res.status(500).send({ message: "Error al crear registro: " + error.message });
  }
};

// --- 4. ACTUALIZAR UNO ---
exports.update = async (req, res) => {
  const id = req.params.id;
  try {
    const registro = await Administrativo.findByPk(id);
    if (!registro) {
      return res.status(404).send({ message: "Registro no encontrado." });
    }
    
    await registro.update(req.body);
    res.status(200).send(registro);
  } catch (error) {
    res.status(500).send({ message: "Error al actualizar registro: " + error.message });
  }
};

// --- 5. ELIMINAR UNO ---
exports.remove = async (req, res) => {
  const id = req.params.id;
  try {
    const registro = await Administrativo.findByPk(id);
    if (!registro) {
      return res.status(404).send({ message: "Registro no encontrado." });
    }

    await registro.destroy();
    res.status(200).send({ message: "Registro eliminado con éxito." });
  } catch (error) {
    res.status(500).send({ message: "Error al eliminar. ¿Tiene solicitudes asociadas?" });
  }
};