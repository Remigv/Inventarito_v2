module.exports = (sequelize, DataTypes) => {
  const Inventario = sequelize.define('Inventario', {
    // Los campos de la tabla
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    nombre: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    }
  }, {
    // Opciones del modelo
    tableName: 'tb_inventarios', // Le decimos el nombre real de la tabla
    timestamps: true // Usará las columnas createdAt y updatedAt que creamos
  });

  Inventario.associate = (models) => {
    // Un Inventario (Pañol) puede tener muchos Items
    Inventario.hasMany(models.Item, {
      foreignKey: 'inventario_id',
      as: 'items'
    });
    // Un Inventario (Pañol) puede tener muchos Operadores
    Inventario.hasMany(models.User, {
      foreignKey: 'inventario_id',
      as: 'operadores'
    });
  };

  return Inventario;
};