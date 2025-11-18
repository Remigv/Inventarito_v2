// Contenido para: inventarito-api/src/models/administrativo.model.js

module.exports = (sequelize, DataTypes) => {
  const Administrativo = sequelize.define('Administrativo', {
    id: { 
      type: DataTypes.INTEGER, 
      autoIncrement: true, 
      primaryKey: true 
    },
    rut: { 
      type: DataTypes.STRING, 
      allowNull: false, 
      unique: true 
    },
    nombre: { 
      type: DataTypes.STRING, 
      allowNull: false 
    },
    apellido: { 
      type: DataTypes.STRING, 
      allowNull: false 
    },
    area: { // <-- La diferencia con 'alumno'
      type: DataTypes.STRING 
    },
    fecha_creacion: { 
      type: DataTypes.DATE, 
      defaultValue: DataTypes.NOW 
    }
  }, {
    tableName: 'tb_administrativos', // Apunta a la tabla correcta
    timestamps: false // Esta tabla no tiene createdAt/updatedAt
  });
  
  return Administrativo;
};