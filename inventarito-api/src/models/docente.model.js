// Contenido CORREGIDO para: inventarito-api/src/models/docente.model.js

module.exports = (sequelize, DataTypes) => {
  const Docente = sequelize.define('Docente', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    rut: { type: DataTypes.STRING, allowNull: false, unique: true },
    nombre: { type: DataTypes.STRING, allowNull: false },
    apellido: { type: DataTypes.STRING, allowNull: false },
    departamento: { type: DataTypes.STRING },
    email: { type: DataTypes.STRING, unique: true, validate: { isEmail: true } },
    
    // --- ¡NUEVO! ---
    // Añadimos la columna de contraseña que faltaba
    contraseña: { 
      type: DataTypes.STRING, 
      allowNull: true // (Puede ser nulo si no tienen login)
    }
    // --- FIN ---

  }, {
    tableName: 'tb_docentes',
    timestamps: false
  });
  return Docente;
};