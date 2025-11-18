const db = require('../models');
// Importamos todos los modelos que necesitamos
const { Solicitud, SolicitudDetalle, Item, Inventario, User, Docente, Alumno, Administrativo, sequelize } = db;
const { Op } = require('sequelize');

// --- 1. OBTENER KPIs POTENTES PARA EL OPERADOR ---
exports.getOperadorKpis = async (req, res) => {
  // Obtenemos el ID de inventario (tu variable original)
  const inventarioId = req.userInventarioId;

  if (!inventarioId) {
    return res.status(403).send({ message: "No tienes un inventario asignado." });
  }

  try {
    // 1. Nombre del Inventario
    const inventario = await Inventario.findByPk(inventarioId, { attributes: ['nombre'] });
    const nombreInventario = inventario ? inventario.nombre : 'Inventario Desconocido';

    // 2. KPIs (Tarjetas) - Usando tus consultas originales
    const [pendientes, prestados, stockBajo, totalItems] = await Promise.all([
      
      // KPI 1: Solicitudes Pendientes
      Solicitud.count({
        where: {
          inventario_id: inventarioId,
          estado: 'Pendiente'
        }
      }),

      // KPI 2: Items Prestados (usando tu columna 'estado_detalle')
      SolicitudDetalle.count({
        include: [{
          model: Item,
          as: 'item',
          attributes: [],
          where: { 
            tipo_item: 'Retornable',
            inventario_id: inventarioId
          }
        }],
        where: {
          estado_detalle: 'Entregada' // Respetamos tu columna original
        }
      }),

      // KPI 3: Items con Stock Bajo (usando tu columna 'cantidad_total')
      Item.count({
        where: {
          inventario_id: inventarioId,
          cantidad_total: { [Op.lte]: 5 } // Respetamos tu lógica original (<= 5)
        }
      }),

      // KPI 4: Total de tipos de items
      Item.count({
        where: { inventario_id: inventarioId }
      })
      
    ]);

    // --- Lógica "Potente" (Gráficos) ---

    // 3. GRÁFICO 1: Top 5 Items más pedidos
    const top_items_pedidos = await SolicitudDetalle.findAll({
      attributes: [
        [sequelize.col('item.nombre'), 'name'], // 'name' para el gráfico
        [sequelize.fn('SUM', sequelize.col('cantidad_solicitada')), 'total'] // 'total' para el gráfico
      ],
      include: [{
        model: Item, as: 'item', attributes: [],
        where: { inventario_id: inventarioId },
        required: true
      }],
      group: ['item.id', 'item.nombre'],
      order: [[sequelize.fn('SUM', sequelize.col('cantidad_solicitada')), 'DESC']],
      limit: 5,
      raw: true
    });

    // 4. GRÁFICO 2: Solicitudes en los últimos 7 días
    const solicitudes_ultimos_dias = await Solicitud.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('fecha_solicitud')), 'name'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total']
      ],
      where: {
        inventario_id: inventarioId,
        fecha_solicitud: {
          [Op.gte]: sequelize.literal('CURDATE() - INTERVAL 7 DAY')
        }
      },
      group: [sequelize.fn('DATE', sequelize.col('fecha_solicitud'))],
      order: [[sequelize.fn('DATE', sequelize.col('fecha_solicitud')), 'ASC']],
      raw: true
    });


    // Devolvemos el objeto de KPIs (estilo original)
    res.status(200).send({
      // KPIs
      nombre_inventario: nombreInventario, // El nuevo dato
      kpi_pendientes: pendientes,
      kpi_prestados: prestados,
      kpi_stock_bajo: stockBajo,
      kpi_total_items: totalItems,
      // Datos de Gráficos
      top_items_pedidos,
      solicitudes_ultimos_dias
    });

  } catch (error) {
    res.status(500).send({ message: "Error al obtener KPIs del Operador: " + error.message });
  }
};

// --- 2. NUEVA FUNCIÓN PARA EL DOCENTE ---
exports.getDocenteKpis = async (req, res) => {
  try {
    // Asumimos que tu middleware de auth (auth.middleware.js) ya pone
    // el ID del usuario y su cargo en 'req'
    const solicitanteId = req.userId; 
    const tipoSolicitante = req.userCargo; 

    if (tipoSolicitante !== 'docente') {
      return res.status(403).send({ message: "Acceso denegado." });
    }

    // 1. KPI: Solicitudes pendientes del docente
    const kpi_pendientes = await Solicitud.count({
      where: {
        solicitante_id: solicitanteId,
        tipo_solicitante: 'docente',
        estado: 'Pendiente'
      }
    });

    // 2. KPI: Items retornables por devolver (usando tu 'estado_detalle')
    const kpi_por_devolver = await SolicitudDetalle.count({
      where: {
        estado_detalle: 'Entregada' // El operador se lo entregó
      },
      include: [
        {
          model: Solicitud,
          as: 'solicitud',
          attributes: [],
          where: {
            solicitante_id: solicitanteId,
            tipo_solicitante: 'docente'
          },
          required: true
        },
        {
          model: Item,
          as: 'item',
          attributes: [],
          where: {
            tipo_item: 'Retornable' // Solo los que debe devolver
          },
          required: true
        }
      ]
    });

    // 3. Últimas 3 solicitudes (para una mini-tabla)
    const ultimas_solicitudes = await Solicitud.findAll({
      where: {
        solicitante_id: solicitanteId,
        tipo_solicitante: 'docente'
      },
      order: [['fecha_solicitud', 'DESC']],
      limit: 3,
      attributes: ['id', 'fecha_solicitud', 'estado']
    });

    res.status(200).send({
      kpi_pendientes,
      kpi_por_devolver,
      ultimas_solicitudes
    });

  } catch (error) {
    res.status(500).send({ message: 'Error al obtener KPIs del docente: ' + error.message });
  }
};


// --- 3. NUEVA FUNCIÓN PARA EL ADMIN (JEFATURA) ---
exports.getAdminKpis = async (req, res) => {
  try {
    // 1. Contamos todos los inventarios activos
    const kpi_total_inventarios = await Inventario.count();

    // 2. Contamos todos los items (tipos, no cantidad)
    const kpi_total_items_tipos = await Item.count();

    // 3. Contamos todas las solicitudes (históricas)
    const kpi_total_solicitudes = await Solicitud.count();

    // 4. Contamos todos los usuarios (sumando tablas)
    const totalOperadores = await User.count({ where: { cargo: 'operador' } });
    const totalDocentes = await Docente.count();
    const totalAlumnos = await Alumno.count();
    const totalAdmins = await Administrativo.count();
    
    const kpi_total_usuarios = totalOperadores + totalDocentes + totalAlumnos + totalAdmins;

    res.status(200).send({
      kpi_total_inventarios,
      kpi_total_items_tipos,
      kpi_total_solicitudes,
      kpi_total_usuarios
    });

  } catch (error) {
    res.status(500).send({ message: 'Error al obtener KPIs de administrador: ' + error.message });
  }
};
// ... (exports.getOperadorKpis está aquí arriba) ...

// --- 2. OBTENER ANALÍTICAS PARA EL OPERADOR ---
exports.getOperadorAnalytics = async (req, res) => {
  const inventarioId = req.userInventarioId;
  if (!inventarioId) {
     return res.status(403).send({ message: "No tienes un inventario asignado." });
  }

  try {
    // 1. Gráfico: Solicitudes por Hora del Día
    const solicitudesPorHora = await db.Solicitud.findAll({
      where: { inventario_id: inventarioId },
      attributes: [
        [db.sequelize.fn('HOUR', db.sequelize.col('fecha_solicitud')), 'hora'],
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'total']
      ],
      group: ['hora'],
      order: [['hora', 'ASC']]
    });

    // 2. Gráfico: Solicitudes por Día de la Semana
    // (DAYOFWEEK() = 1:Domingo, 2:Lunes... 7:Sábado)
    const solicitudesPorDia = await db.Solicitud.findAll({
      where: { inventario_id: inventarioId },
      attributes: [
        [db.sequelize.fn('DAYOFWEEK', db.sequelize.col('fecha_solicitud')), 'dia_num'],
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'total']
      ],
      group: ['dia_num'],
      order: [['dia_num', 'ASC']]
    });

    // 3. Tabla: Top 5 Solicitantes
    // (Esta es la consulta más compleja)
    const topSolicitantesRaw = await db.Solicitud.findAll({
      where: { inventario_id: inventarioId },
      attributes: [
        'solicitante_id',
        'tipo_solicitante',
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'total_solicitudes']
      ],
      group: ['solicitante_id', 'tipo_solicitante'],
      order: [[db.sequelize.literal('total_solicitudes'), 'DESC']],
      limit: 5
    });
    
    // Mapear los IDs a Nombres (como hicimos en la tabla de solicitudes)
    const topSolicitantes = await Promise.all(
      topSolicitantesRaw.map(async (s) => {
        let nombre = 'Usuario Desconocido';
        let info = null;
        if (s.tipo_solicitante === 'docente') {
          info = await db.Docente.findByPk(s.solicitante_id, { attributes: ['nombre', 'apellido'] });
        } else if (s.tipo_solicitante === 'alumno') {
          info = await db.Alumno.findByPk(s.solicitante_id, { attributes: ['nombre', 'apellido'] });
        } else if (s.tipo_solicitante === 'administrativo') {
          info = await db.Administrativo.findByPk(s.solicitante_id, { attributes: ['nombre', 'apellido'] });
        }
        if (info) nombre = `${info.nombre} ${info.apellido}`;
        
        return {
          nombre: nombre,
          tipo: s.tipo_solicitante,
          total: s.dataValues.total_solicitudes // Accedemos al valor 'total_solicitudes'
        };
      })
    );

    // Devolvemos todo en un solo objeto
    res.status(200).send({
      solicitudesPorHora,
      solicitudesPorDia,
      topSolicitantes
    });

  } catch (error) {
    res.status(500).send({ message: "Error al obtener analíticas: " + error.message });
  }
};

// --- 3. OBTENER "ITEMS PRESTADOS" PARA EL DOCENTE/SOLICITANTE ---
exports.getSolicitantePrestamos = async (req, res) => {
  // Obtenemos el ID y cargo del "Guardia de Seguridad" (Middleware)
  const solicitanteId = req.userId;
  const solicitanteCargo = req.userCargo;

  try {
    // Buscamos en tb_solicitud_detalles
    const prestamos = await db.SolicitudDetalle.findAll({
      where: {
        estado_detalle: 'Entregada' // Estado "En Préstamo"
      },
      include: [
        {
          // Unimos con tb_solicitudes
          model: db.Solicitud,
          as: 'solicitud',
          attributes: [], // No necesitamos los datos, solo el filtro
          where: {
            // Filtramos por el ID y tipo del usuario logueado
            solicitante_id: solicitanteId,
            tipo_solicitante: solicitanteCargo
          }
        },
        {
          // Unimos con tb_items
          model: db.Item,
          as: 'item',
          attributes: ['nombre'], // Queremos el nombre del item
          where: {
            tipo_item: 'Retornable' // Solo nos importan los retornables
          }
        }
      ],
      // Devolvemos solo los datos que necesitamos
      attributes: ['id', 'solicitud_id', 'cantidad_solicitada', 'updatedAt'],
      order: [['updatedAt', 'ASC']] // Mostrar los préstamos más antiguos primero
    });

    res.status(200).send(prestamos);

  } catch (error) {
    res.status(500).send({ message: "Error al obtener items prestados: " + error.message });
  }
};
// --- 4. OBTENER KPIs Y ANALÍTICAS PARA EL SUPER-ADMIN ---
exports.getAdminAnalytics = async (req, res) => {
  // Primero, verificamos que el usuario sea REALMENTE un admin
  if (req.userCargo !== 'admin') {
    return res.status(403).send({ message: "Acceso denegado. Se requiere rol de Admin." });
  }

  try {
    // Usamos Promise.all para ejecutar todas las consultas en paralelo
    const [
      totalOperadores,
      totalInventarios,
      totalItems,
      actividadPorInventario
    ] = await Promise.all([
      
      // KPI 1: Total de Operadores
      db.User.count({ where: { cargo: 'operador' } }),

      // KPI 2: Total de Inventarios (Pañoles/Bodegas)
      db.Inventario.count(),
      
      // KPI 3: Total de Items (sumatoria de todo el stock)
      db.Item.sum('cantidad_total'),

      // Gráfico 1: Actividad por Inventario (Cuántas solicitudes tiene cada uno)
      db.Solicitud.findAll({
        attributes: [
          // Cuenta las solicitudes
          [db.sequelize.fn('COUNT', db.sequelize.col('Solicitud.id')), 'total_solicitudes']
        ],
        include: [{
          model: db.Inventario,
          as: 'inventario',
          attributes: ['nombre'] // Agrupa por nombre de inventario
        }],
        group: ['inventario.id', 'inventario.nombre'],
        order: [[db.sequelize.literal('total_solicitudes'), 'DESC']]
      })
      
    ]);

    // Devolvemos el objeto de KPIs y analíticas
    res.status(200).send({
      kpi_total_operadores: totalOperadores,
      kpi_total_inventarios: totalInventarios,
      kpi_total_items: totalItems || 0, // Si no hay items, devuelve 0
      actividadPorInventario
    });

  } catch (error) {
    res.status(500).send({ message: "Error al obtener analíticas de Admin: " + error.message });
  }
};