// Contenido CORREGIDO para: inventarito-api/src/api/solicitud.controller.js

const db = require('../models');
// Importamos todos los modelos que necesitamos
const { Solicitud, SolicitudDetalle, Sala, Docente, Alumno, Administrativo, Item } = db;
const { Op } = require('sequelize'); // Para consultas avanzadas (Operadores)

// =================================================================
// --- ¡FUNCIÓN AYUDANTE CORREGIDA! ---
// =================================================================
async function checkCompletarSolicitud(solicitud_id, t) {
  
  // 1. Contamos cuántos items siguen 'Pendiente' (por entregar)
  const itemsPendientes = await SolicitudDetalle.count({
    where: { 
      solicitud_id: solicitud_id, 
      estado_detalle: 'Pendiente' 
    },
    transaction: t
  });

  // 2. Contamos cuántos items 'Retornables' están 'Entregada' (en préstamo)
  const itemsEnPrestamo = await SolicitudDetalle.count({
    include: [{ 
      model: Item, 
      as: 'item', 
      attributes: [], // No necesitamos los datos, solo el 'tipo_item'
      where: { tipo_item: 'Retornable' } // Solo nos importan los retornables
    }],
    where: {
      solicitud_id: solicitud_id,
      estado_detalle: 'Entregada' // 'Entregada' en un Retornable = En Préstamo
    },
    transaction: t
  });
  
  let nuevoEstadoGeneral = 'Completado'; // Asumimos éxito (Completado)
  
  if (itemsPendientes > 0) {
    // Si todavía hay items por entregar, la solicitud sigue Pendiente
    nuevoEstadoGeneral = 'Pendiente'; 
  } else if (itemsEnPrestamo > 0) {
    // Si ya se entregó todo, pero hay items "en préstamo", la solicitud sigue activa
    // (La mantenemos como 'Pendiente' para que el Operador la siga viendo)
    nuevoEstadoGeneral = 'Pendiente';
  }
  
  // 3. Actualizamos la solicitud principal (tb_solicitud)
  await Solicitud.update(
    { estado: nuevoEstadoGeneral },
    { where: { id: solicitud_id } },
    { transaction: t }
  );
}
// =================================================================
// --- FIN DE LA CORRECCIÓN ---
// =================================================================


// --- 1. OBTENER SOLICITUDES (¡ACTUALIZADO CON FILTRO!) ---
exports.findAllByInventario = async (req, res) => {
  const inventarioId = req.userInventarioId;
  const { estado } = req.query; // <-- ¡NUEVO! Leemos el filtro de la URL

  if (!inventarioId && req.userCargo !== 'admin') {
     return res.status(403).send({ message: "No tienes un inventario asignado." });
  }
  
  try {
    // --- ¡NUEVO! Construcción de la cláusula 'where' ---
    const whereClause = {
      inventario_id: inventarioId
    };

    if (estado) {
      whereClause.estado = estado; // Añade el filtro de estado si existe
    }
    // --- Fin del cambio ---

    const solicitudes = await Solicitud.findAll({
      where: whereClause, // <-- ¡USA EL NUEVO FILTRO!
      include: [
        {
          model: Sala,
          as: 'sala', 
          attributes: ['nombre_sala']
        },
      ],
      order: [['fecha_solicitud', 'DESC']]
    });

    // ... (El resto de la función para buscar nombres sigue igual) ...
    // ...
    const solicitudesConNombres = await Promise.all(
      solicitudes.map(async (sol) => {
        // ... (código de mapeo sin cambios) ...
        let solicitanteNombre = 'Usuario Desconocido';
        let solicitanteInfo = null;
        if (sol.tipo_solicitante === 'docente') {
          solicitanteInfo = await Docente.findByPk(sol.solicitante_id, { attributes: ['nombre', 'apellido'] });
        } else if (sol.tipo_solicitante === 'alumno') {
          solicitanteInfo = await Alumno.findByPk(sol.solicitante_id, { attributes: ['nombre', 'apellido'] });
        } else if (sol.tipo_solicitante === 'administrativo') {
          solicitanteInfo = await Administrativo.findByPk(sol.solicitante_id, { attributes: ['nombre', 'apellido'] });
        }
        if (solicitanteInfo) {
          solicitanteNombre = `${solicitanteInfo.nombre} ${solicitanteInfo.apellido}`;
        }
        return {
          id: sol.id,
          fecha_solicitud: sol.fecha_solicitud,
          estado: sol.estado,
          tipo_solicitante: sol.tipo_solicitante,
          nombre_sala: sol.sala?.nombre_sala || 'N/A',
          solicitante_nombre: solicitanteNombre
        };
      })
    );
    res.status(200).send(solicitudesConNombres);
    
  } catch (error) {
    res.status(500).send({ message: "Error al obtener solicitudes: " + error.message });
  }
};

// --- 2. OBTENER DETALLES DE UNA SOLICITUD (Sin cambios) ---
exports.findDetallesById = async (req, res) => {
  const solicitudId = req.params.id;
  try {
    const detalles = await SolicitudDetalle.findAll({
      where: { solicitud_id: solicitudId },
      include: [ { model: Item, as: 'item', attributes: ['nombre', 'tipo_item'] } ]
    });
    if (!detalles) {
      return res.status(404).send({ message: "Detalles no encontrados." });
    }
    res.status(200).send(detalles);
  } catch (error) {
    res.status(500).send({ message: "Error al obtener detalles: " + error.message });
  }
};

// --- 3. CREAR UNA NUEVA SOLICITUD (¡VERSIÓN MEJORADA!) ---
exports.create = async (req, res) => {
  // Obtenemos los datos del *Operador* (quien está logueado) desde el token
  const operadorCargo = req.userCargo;
  
  // Obtenemos los datos del *Formulario*
  const { 
    inventarioId, 
    salaId, 
    carrito,
    solicitante_id, // <-- ¡NUEVO! El ID del Docente/Alumno
    tipo_solicitante // <-- ¡NUEVO! El tipo ('docente'/'alumno')
  } = req.body;

  // --- Lógica de Asignación de Solicitante ---
  let solicitanteFinal_ID;
  let solicitanteFinal_Tipo;

  if (operadorCargo === 'operador' || operadorCargo === 'admin') {
    // Si es Operador/Admin, CONFIAMOS en los datos del formulario
    if (!solicitante_id || !tipo_solicitante) {
      return res.status(400).send({ message: "Como Operador, debes seleccionar un solicitante." });
    }
    solicitanteFinal_ID = solicitante_id;
    solicitanteFinal_Tipo = tipo_solicitante;
  } else {
    // Si es un Docente (o cualquier otro rol), IGNORAMOS el formulario
    // y usamos los datos del token para evitar suplantación.
    solicitanteFinal_ID = req.userId;
    solicitanteFinal_Tipo = operadorCargo; // (ej. 'docente')
  }
  // --- Fin de Lógica de Asignación ---


  // Validación rápida
  if (!inventarioId || !salaId || !carrito || carrito.length === 0) {
    return res.status(400).send({ message: "Faltan datos clave (inventario, sala o items)." });
  }

  const t = await db.sequelize.transaction();
  try {
    // --- PASO 1: Crear el encabezado (Ahora usa los datos correctos) ---
    const solicitud = await Solicitud.create({
      solicitante_id: solicitanteFinal_ID,
      tipo_solicitante: solicitanteFinal_Tipo,
      inventario_id: inventarioId,
      sala_id: salaId,
      estado: 'Pendiente' 
    }, { transaction: t });

    // --- PASO 2: Recorrer el carrito (Sin cambios) ---
    for (const itemDelCarrito of carrito) {
      const itemDB = await Item.findByPk(itemDelCarrito.id, { transaction: t, lock: true });
      if (!itemDB) { throw new Error(`Item con ID ${itemDelCarrito.id} no encontrado.`); }
      if (itemDB.cantidad_disponible < itemDelCarrito.cantidad_solicitada) {
        throw new Error(`No hay stock disponible para "${itemDB.nombre}".`);
      }
      await SolicitudDetalle.create({
        solicitud_id: solicitud.id,
        item_id: itemDelCarrito.id,
        cantidad_solicitada: itemDelCarrito.cantidad_solicitada,
        estado_detalle: 'Pendiente'
      }, { transaction: t });
      if (itemDB.tipo_item === 'Retornable') {
        itemDB.cantidad_disponible -= itemDelCarrito.cantidad_solicitada;
      } else {
        itemDB.cantidad_total -= itemDelCarrito.cantidad_solicitada;
        itemDB.cantidad_disponible -= itemDelCarrito.cantidad_solicitada;
      }
      await itemDB.save({ transaction: t });
    }

    // --- PASO 3: ¡Éxito! Confirmar ---
    await t.commit();
    res.status(201).send({ message: "Solicitud creada con éxito.", solicitudId: solicitud.id });

  } catch (error) {
    // --- PASO 4: ¡Error! Revertir ---
    await t.rollback();
    res.status(500).send({ message: `Error al crear la solicitud: ${error.message}` });
  }
};

// --- 4. ENTREGAR UN ITEM (Sin cambios, ahora usa el ayudante corregido) ---
exports.entregarItem = async (req, res) => {
  const { id_detalle } = req.body; 
  if (!id_detalle) {
    return res.status(400).send({ message: "Falta el ID del detalle." });
  }
  const t = await db.sequelize.transaction();
  try {
    const [updated] = await SolicitudDetalle.update(
      { estado_detalle: 'Entregada' },
      { where: { id: id_detalle, estado_detalle: 'Pendiente' } },
      { transaction: t }
    );
    if (updated === 0) {
      throw new Error("El item no estaba pendiente o no existe.");
    }
    const detalle = await SolicitudDetalle.findByPk(id_detalle, { transaction: t });
    await checkCompletarSolicitud(detalle.solicitud_id, t);
    await t.commit();
    res.status(200).send({ message: "Item marcado como 'Entregada'." });
  } catch (error) {
    await t.rollback();
    res.status(500).send({ message: `Error al entregar item: ${error.message}` });
  }
};

// --- 5. DEVOLVER UN ITEM (Sin cambios, ahora usa el ayudante corregido) ---
exports.devolverItem = async (req, res) => {
  const { id_detalle, item_id, cantidad_solicitada } = req.body;
  if (!id_detalle || !item_id || !cantidad_solicitada) {
    return res.status(400).send({ message: "Faltan datos (detalle, item, cantidad)." });
  }
  const t = await db.sequelize.transaction();
  try {
    await Item.increment(
      { cantidad_disponible: cantidad_solicitada },
      { where: { id: item_id, tipo_item: 'Retornable' } },
      { transaction: t }
    );
    const [updated] = await SolicitudDetalle.update(
      { estado_detalle: 'Devuelto' },
      { where: { id: id_detalle, estado_detalle: 'Entregada' } },
      { transaction: t }
    );
    if (updated === 0) {
      throw new Error("El item no estaba 'Entregada' o no existe.");
    }
    const detalle = await SolicitudDetalle.findByPk(id_detalle, { transaction: t });
    await checkCompletarSolicitud(detalle.solicitud_id, t);
    await t.commit();
    res.status(200).send({ message: "Item marcado como 'Devuelto' y stock actualizado." });
  } catch (error) {
    await t.rollback();
    res.status(500).send({ message: `Error al devolver item: ${error.message}` });
  }
};

// --- 6. OBTENER "MIS SOLICITUDES" (Para Docentes/Alumnos) ---
exports.findMisSolicitudes = async (req, res) => {
  // Obtenemos el ID y cargo del "Guardia de Seguridad" (Middleware)
  const solicitanteId = req.userId;
  const solicitanteCargo = req.userCargo;

  try {
    const solicitudes = await Solicitud.findAll({
      where: {
        solicitante_id: solicitanteId,
        tipo_solicitante: solicitanteCargo
      },
      include: [
        {
          model: Sala,
          as: 'sala', // (tb_solicitudes -> tb_salas)
          attributes: ['nombre_sala'] // Solo queremos el nombre
        },
        {
          model: db.Inventario, // (tb_solicitudes -> tb_inventarios)
          as: 'inventario',
          attributes: ['nombre'] // Queremos saber de qué pañol pidió
        }
      ],
      order: [['fecha_solicitud', 'DESC']]
    });

    res.status(200).send(solicitudes);
    
  } catch (error) {
    res.status(500).send({ message: "Error al obtener mis solicitudes: " + error.message });
  }
};