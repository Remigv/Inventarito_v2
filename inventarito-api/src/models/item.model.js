module.exports = (sequelize, DataTypes) => {
  const Item = sequelize.define('Item', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    nombre: {
      type: DataTypes.STRING,
      allowNull: false
    },
    descripcion: {
      type: DataTypes.TEXT
    },
    tipo_item: {
      type: DataTypes.ENUM('Consumible', 'Retornable'),
      allowNull: false,
      defaultValue: 'Consumible'
    },
    cantidad_total: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    cantidad_disponible: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    factura: {
      type: DataTypes.STRING
    },
    carrera: {
      type: DataTypes.STRING
    },
    inventario_id: { // La llave foránea
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    tableName: 'tb_items',
    timestamps: true
  });

  Item.associate = (models) => {
    // Un Item pertenece a un Inventario
    Item.belongsTo(models.Inventario, {
      foreignKey: 'inventario_id',
      as: 'inventario'
    });
  };

  return Item;
};