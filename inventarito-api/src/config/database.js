// Usamos 'dotenv' para leer variables de entorno (como en .env)
// Es una práctica profesional para no "quemar" contraseñas en el código.
require('dotenv').config();

module.exports = {
  // Configuración para el entorno de desarrollo
  development: {
    username: process.env.DB_USER || 'root', // Tu usuario de MySQL (usualmente 'root')
    password: process.env.DB_PASSWORD || '',  // Tu contraseña de MySQL (usualmente vacía en XAMPP)
    database: process.env.DB_NAME || 'inventarito_v2', // El nombre de la BD que acabamos de crear
    host: process.env.DB_HOST || '127.0.0.1', // 'localhost'
    dialect: 'mysql'
  },
  // (Aquí se pueden añadir 'test' y 'production' para el futuro)
};