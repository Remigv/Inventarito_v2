module.exports = (sequelize, DataTypes) => {
  const Solicitud = sequelize.define('Solicitud', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    solicitante_id: { type: DataTypes.INTEGER, allowNull: false },
    tipo_solicitante: { type: DataTypes.ENUM('docente', 'alumno', 'administrativo'), allowNull: false },
    inventario_id: { type: DataTypes.INTEGER, allowNull: false },
    sala_id: { type: DataTypes.INTEGER },
    fecha_solicitud: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    estado: { type: DataTypes.ENUM('Pendiente', 'Completado', 'Rechazado'), allowNull: false, defaultValue: 'Pendiente' }
  }, {
    tableName: 'tb_solicitudes',
    timestamps: true // createdAt y updatedAt
  });

  Solicitud.associate = (models) => {
    // Una solicitud pertenece a un Inventario
    Solicitud.belongsTo(models.Inventario, { foreignKey: 'inventario_id', as: 'inventario' });
    // Una solicitud pertenece a una Sala
    Solicitud.belongsTo(models.Sala, { foreignKey: 'sala_id', as: 'sala' });
    // Una solicitud tiene MUCHOS detalles (items)
    Solicitud.hasMany(models.SolicitudDetalle, { foreignKey: 'solicitud_id', as: 'detalles' });
    
    // (Relaciones polimórficas para el solicitante - lo manejaremos en la lógica)
  };

  return Solicitud;
};