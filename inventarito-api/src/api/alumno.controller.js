// Contenido para: inventarito-api/src/api/alumno.controller.js

const db = require('../models');
const Alumno = db.Alumno; // Nuestro modelo 'Alumno'

// --- 1. OBTENER TODOS LOS ALUMNOS ---
exports.findAll = async (req, res) => {
  try {
    const alumnos = await Alumno.findAll({
      order: [['apellido', 'ASC']]
    });
    res.status(200).send(alumnos);
  } catch (error) {
    res.status(500).send({ message: "Error al obtener alumnos: " + error.message });
  }
};

// --- 2. OBTENER UN SOLO ALUMNO (para editar) ---
exports.findOne = async (req, res) => {
  const id = req.params.id;
  try {
    const alumno = await Alumno.findByPk(id);
    if (alumno) {
      res.status(200).send(alumno);
    } else {
      res.status(404).send({ message: "Alumno no encontrado." });
    }
  } catch (error) {
    res.status(500).send({ message: "Error al buscar alumno: " + error.message });
  }
};

// --- 3. CREAR UN NUEVO ALUMNO ---
exports.create = async (req, res) => {
  const { rut, nombre, carrera } = req.body;

  if (!rut || !nombre || !carrera) {
    return res.status(400).send({ message: "RUT, Nombre y Carrera son obligatorios." });
  }

  try {
    const newAlumno = await Alumno.create(req.body);
    res.status(201).send(newAlumno);
  } catch (error) {
    res.status(500).send({ message: "Error al crear alumno: " + error.message });
  }
};

// --- 4. ACTUALIZAR UN ALUMNO ---
exports.update = async (req, res) => {
  const id = req.params.id;
  try {
    const alumno = await Alumno.findByPk(id);
    if (!alumno) {
      return res.status(404).send({ message: "Alumno no encontrado." });
    }
    
    await alumno.update(req.body);
    res.status(200).send(alumno);
  } catch (error) {
    res.status(500).send({ message: "Error al actualizar alumno: " + error.message });
  }
};

// --- 5. ELIMINAR UN ALUMNO ---
exports.remove = async (req, res) => {
  const id = req.params.id;
  try {
    const alumno = await Alumno.findByPk(id);
    if (!alumno) {
      return res.status(404).send({ message: "Alumno no encontrado." });
    }

    await alumno.destroy();
    res.status(200).send({ message: "Alumno eliminado con éxito." });
  } catch (error) {
    res.status(500).send({ message: "Error al eliminar. ¿Tiene solicitudes asociadas?" });
  }
};