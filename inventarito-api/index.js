// 1. Cargar variables de entorno
require('dotenv').config();

// 2. Importar Express
const express = require('express');
const cors = require('cors');

// 3. ¡NUEVO! Importar la conexión a la Base de Datos
const db = require('./src/models'); 

// 4. Crear la aplicación de Express
const app = express();

// 5. Configurar Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 6. Ruta de Bienvenida (para probar)
app.get('/', (req, res) => {
  res.json({
    message: '¡Bienvenido a la API de Inventarito V2!'
  });
});

// 7. Definir el puerto
const PORT = process.env.PORT || 8080;

// 8. Iniciar el servidor Y CONECTAR A LA BD
app.listen(PORT, async () => {
  console.log(`Servidor API corriendo en http://localhost:${PORT}`);
  
  // ¡NUEVO! Sincronizar Sequelize con la Base de Datos
  try {
    await db.sequelize.authenticate(); // Intenta conectar
    // await db.sequelize.sync(); // OJO: sync() intenta crear las tablas (peligroso si ya existen)
    console.log('✅ Base de datos conectada exitosamente (MySQL).');
  } catch (error) {
    console.error('❌ No se pudo conectar a la base de datos:', error);
  }
});
// ... (justo después de app.use(express.urlencoded...))

// 6. Ruta de Bienvenida (para probar)
app.get('/', (req, res) => {
  res.json({
    message: '¡Bienvenido a la API de Inventarito V2!'
  });
});

// ¡NUEVO! Conectar las rutas de autenticación
const authRoutes = require('./src/routes/auth.routes');
app.use('/api/auth', authRoutes);

// ¡NUEVO! Conectar las rutas de items
const itemRoutes = require('./src/routes/item.routes');
app.use('/api/items', itemRoutes); // Prefijo /api/items

// ¡NUEVO! Conectar las rutas de solicitudes
const solicitudRoutes = require('./src/routes/solicitud.routes');
app.use('/api/solicitudes', solicitudRoutes); // Prefijo /api/solicitudes

//¡NUEVO! Conectar las rutas de listas (para los dropdowns)
const listasRoutes = require('./src/routes/listas.routes.js');
app.use('/api/listas', listasRoutes); // Prefijo /api/listas

// ¡NUEVO! Conectar las rutas de CRUD de Salas
const salaRoutes = require('./src/routes/sala.routes.js');
app.use('/api/salas', salaRoutes); // Prefijo /api/salas

// ¡NUEVO! Conectar las rutas de CRUD de Docentes
const docenteRoutes = require('./src/routes/docente.routes.js');
app.use('/api/docentes', docenteRoutes); // Prefijo /api/docentes

// ¡NUEVO! Conectar las rutas de CRUD de Alumnos
const alumnoRoutes = require('./src/routes/alumno.routes.js');
app.use('/api/alumnos', alumnoRoutes); // Prefijo /api/alumnos

// ¡NUEVO! Conectar las rutas de CRUD de Administrativos
const administrativoRoutes = require('./src/routes/administrativo.routes.js');
app.use('/api/administrativos', administrativoRoutes); // Prefijo /api/administrativos

// ¡NUEVO! Conectar las rutas del Dashboard
const dashboardRoutes = require('./src/routes/dashboard.routes.js');
app.use('/api/dashboard', dashboardRoutes); // Prefijo /api/dashboard

// ¡NUEVO! Conectar las rutas de CRUD de tb_users
const userRoutes = require('./src/routes/user.routes.js');
app.use('/api/users', userRoutes); // Prefijo /api/users

// ¡NUEVO! Conectar las rutas de CRUD de tb_inventarios
const inventarioRoutes = require('./src/routes/inventario.routes.js');
app.use('/api/inventarios', inventarioRoutes); // Prefijo /api/inventarios

// 7. Definir el puerto
// ... (el resto del archivo sigue igual) ...