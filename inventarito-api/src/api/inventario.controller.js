// Contenido para: inventarito-api/src/api/inventario.controller.js

const db = require('../models');
const Inventario = db.Inventario; // Nuestro modelo 'Inventario' (tb_inventarios)

// --- 1. OBTENER TODOS LOS INVENTARIOS ---
exports.findAll = async (req, res) => {
  try {
    const inventarios = await Inventario.findAll({
      order: [['nombre', 'ASC']]
    });
    res.status(200).send(inventarios);
  } catch (error) {
    res.status(500).send({ message: "Error al obtener inventarios: " + error.message });
  }
};

// --- 2. OBTENER UNO (para editar) ---
exports.findOne = async (req, res) => {
  const id = req.params.id;
  try {
    const inventario = await Inventario.findByPk(id);
    if (inventario) {
      res.status(200).send(inventario);
    } else {
      res.status(404).send({ message: "Inventario no encontrado." });
    }
  } catch (error) {
    res.status(500).send({ message: "Error al buscar inventario: " + error.message });
  }
};

// --- 3. CREAR UN NUEVO INVENTARIO ---
exports.create = async (req, res) => {
  const { nombre } = req.body;
  if (!nombre) {
    return res.status(400).send({ message: "El nombre es obligatorio." });
  }

  try {
    const newInventario = await Inventario.create({ nombre });
    res.status(201).send(newInventario);
  } catch (error) {
    res.status(500).send({ message: "Error al crear inventario: " + error.message });
  }
};

// --- 4. ACTUALIZAR UN INVENTARIO ---
exports.update = async (req, res) => {
  const id = req.params.id;
  const { nombre } = req.body;
  try {
    const inventario = await Inventario.findByPk(id);
    if (!inventario) {
      return res.status(404).send({ message: "Inventario no encontrado." });
    }
    
    inventario.nombre = nombre;
    await inventario.save();
    
    res.status(200).send(inventario);
  } catch (error) {
    res.status(500).send({ message: "Error al actualizar inventario: " + error.message });
  }
};

// --- 5. ELIMINAR UN INVENTARIO ---
exports.remove = async (req, res) => {
  const id = req.params.id;
  try {
    const inventario = await Inventario.findByPk(id);
    if (!inventario) {
      return res.status(404).send({ message: "Inventario no encontrado." });
    }

    await inventario.destroy();
    res.status(200).send({ message: "Inventario eliminado con éxito." });
  } catch (error) {
    // Error común: El inventario tiene items o usuarios (Foreign Key)
    res.status(500).send({ message: "Error al eliminar. Asegúrese de que no tenga items o usuarios asignados." });
  }
};