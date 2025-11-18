// Contenido para: inventarito-api/src/api/item.controller.js

const db = require('../models');
const Item = db.Item; // Nuestro modelo 'Item'

// --- 1. OBTENER ITEMS (SOLO DEL INVENTARIO DEL OPERADOR) ---
exports.findAllByInventario = async (req, res) => {
  // Obtenemos el ID de inventario del "Guardia de Seguridad" (Middleware)
  const inventarioId = req.userInventarioId;

  // Si es un operador sin inventario asignado, o no es admin, no puede ver
  if (!inventarioId && req.userCargo !== 'admin') {
     return res.status(403).send({ message: "No tienes un inventario asignado." });
  }
  
  // (Si es admin, podríamos tener una lógica para que vea todos, 
  // pero por ahora nos centramos en el operador)

  try {
    const items = await Item.findAll({
      where: { inventario_id: inventarioId }, // ¡Filtro clave!
      order: [['nombre', 'ASC']]
    });
    res.status(200).send(items);
  } catch (error) {
    res.status(500).send({ message: "Error al obtener items: " + error.message });
  }
};

// --- 2. CREAR UN NUEVO ITEM ---
exports.create = async (req, res) => {
  const inventarioId = req.userInventarioId;
  const { nombre, tipo_item, cantidad_total } = req.body;

  try {
    // Al crear, 'disponible' es igual a 'total'
    const newItem = await Item.create({
      ...req.body,
      inventario_id: inventarioId, // Forzamos que sea de su inventario
      cantidad_disponible: cantidad_total // Sincronizamos
    });
    res.status(201).send(newItem);
  } catch (error) {
    res.status(500).send({ message: "Error al crear el item: " + error.message });
  }
};

// ... (exports.findAllByInventario y exports.create están aquí arriba) ...

// --- 3. ACTUALIZAR UN ITEM ---
exports.update = async (req, res) => {
  const itemId = req.params.id; // El ID viene de la URL (ej. /api/items/5)
  const inventarioId = req.userInventarioId;

  try {
    const item = await Item.findOne({
      where: { id: itemId, inventario_id: inventarioId }
    });

    if (!item) {
      return res.status(404).send({ message: "Item no encontrado o no pertenece a tu inventario." });
    }

    // Si es consumible, sincronizamos stock total y disponible
    if (req.body.tipo_item === 'Consumible') {
      req.body.cantidad_disponible = req.body.cantidad_total;
    }

    await item.update(req.body);
    res.status(200).send(item);
  } catch (error) {
    res.status(500).send({ message: "Error al actualizar el item: " + error.message });
  }
};

// --- 4. ELIMINAR UN ITEM ---
exports.remove = async (req, res) => {
  const itemId = req.params.id;
  const inventarioId = req.userInventarioId;

  try {
    const item = await Item.findOne({
      where: { id: itemId, inventario_id: inventarioId }
    });

    if (!item) {
      return res.status(404).send({ message: "Item no encontrado o no pertenece a tu inventario." });
    }

    await item.destroy();
    res.status(200).send({ message: "Item eliminado con éxito." });
  } catch (error) {
    // Error común: El item está en una solicitud (Foreign Key)
    res.status(500).send({ message: "Error al eliminar el item. ¿Está en uso en una solicitud?" });
  }
};