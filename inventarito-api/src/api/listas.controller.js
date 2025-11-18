// Contenido para: inventarito-api/src/api/listas.controller.js
const db = require('../models');
const { Inventario, Sala, Item } = db; // Importamos los modelos que necesitamos

// --- 1. OBTENER TODOS LOS INVENTARIOS (Pañol, Lab TI, etc.) ---
exports.getInventarios = async (req, res) => {
  try {
    const inventarios = await Inventario.findAll({
      attributes: ['id', 'nombre'] // Solo necesitamos el ID y el nombre
    });
    res.status(200).send(inventarios);
  } catch (error) {
    res.status(500).send({ message: "Error al obtener lista de inventarios." });
  }
};

// --- 2. OBTENER TODAS LAS SALAS ---
exports.getSalas = async (req, res) => {
  try {
    const salas = await Sala.findAll({
      attributes: ['id', 'nombre_sala']
    });
    res.status(200).send(salas);
  } catch (error) {
    res.status(500).send({ message: "Error al obtener lista de salas." });
  }
};

// --- 3. OBTENER ITEMS DE UN INVENTARIO ESPECÍFICO ---
// (Solo los que están disponibles)
exports.getItemsPorInventario = async (req, res) => {
  const inventarioId = req.params.id; // El ID del inventario vendrá en la URL
  try {
    const items = await Item.findAll({
      where: {
        inventario_id: inventarioId,
        cantidad_disponible: { [db.Sequelize.Op.gt]: 0 } // Op.gt = "Greater Than" (mayor que 0)
      },
      attributes: ['id', 'nombre', 'tipo_item', 'cantidad_disponible']
    });
    res.status(200).send(items);
  } catch (error) {
    res.status(500).send({ message: "Error al obtener items del inventario." });
  }
};

// --- 4. OBTENER TODOS LOS POSIBLES SOLICITANTES ---
exports.getSolicitantes = async (req, res) => {
  try {
    // Usamos Promise.all para ejecutar las 3 búsquedas en paralelo
    const [docentes, alumnos, admins] = await Promise.all([
      db.Docente.findAll({ attributes: ['id', 'nombre', 'apellido', 'rut'] }),
      db.Alumno.findAll({ attributes: ['id', 'nombre', 'apellido', 'rut'] }),
      db.Administrativo.findAll({ attributes: ['id', 'nombre', 'apellido', 'rut'] })
    ]);

    // Damos formato a los datos para que el Frontend los entienda
    const listaCombinada = [
      ...docentes.map(u => ({ 
        id: u.id, 
        nombre: `${u.nombre} ${u.apellido} (Docente)`, 
        tipo_solicitante: 'docente' 
      })),
      ...alumnos.map(u => ({ 
        id: u.id, 
        nombre: `${u.nombre} ${u.apellido} (Alumno)`, 
        tipo_solicitante: 'alumno' 
      })),
      ...admins.map(u => ({ 
        id: u.id, 
        nombre: `${u.nombre} ${u.apellido} (Admin)`, 
        tipo_solicitante: 'administrativo' 
      }))
    ];

    // Ordenamos la lista alfabéticamente por nombre
    listaCombinada.sort((a, b) => a.nombre.localeCompare(b.nombre));

    res.status(200).send(listaCombinada);
    
  } catch (error) {
    res.status(500).send({ message: "Error al obtener la lista de solicitantes." });
  }
};