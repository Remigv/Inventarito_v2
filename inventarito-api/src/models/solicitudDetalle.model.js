module.exports = (sequelize, DataTypes) => {
  const SolicitudDetalle = sequelize.define('SolicitudDetalle', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    solicitud_id: { type: DataTypes.INTEGER, allowNull: false },
    item_id: { type: DataTypes.INTEGER, allowNull: false },
    cantidad_solicitada: { type: DataTypes.INTEGER, allowNull: false },
    estado_detalle: { type: DataTypes.ENUM('Pendiente', 'Entregada', 'Devuelto', 'Rechazado'), allowNull: false, defaultValue: 'Pendiente' },
    observacion: { type: DataTypes.TEXT }
  }, {
    tableName: 'tb_solicitud_detalles',
    timestamps: true
  });

  SolicitudDetalle.associate = (models) => {
    // Un detalle pertenece a una Solicitud
    SolicitudDetalle.belongsTo(models.Solicitud, { foreignKey: 'solicitud_id', as: 'solicitud' });
    // Un detalle pertenece a un Item (para saber el nombre)
    SolicitudDetalle.belongsTo(models.Item, { foreignKey: 'item_id', as: 'item' });
  };

  return SolicitudDetalle;
};