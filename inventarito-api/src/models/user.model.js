module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    nombre: {
      type: DataTypes.STRING,
      allowNull: false
    },
    apellido: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true // Validación
      }
    },
    contrasena: {
      type: DataTypes.STRING,
      allowNull: false
    },
    cargo: {
      type: DataTypes.ENUM('admin', 'operador'),
      allowNull: false
    },
    inventario_id: { // La llave foránea
      type: DataTypes.INTEGER,
      allowNull: true // Es nulo para los 'admin'
    }
  }, {
    tableName: 'tb_users',
    timestamps: true
  });

  User.associate = (models) => {
    // Un Usuario (Operador) pertenece a un Inventario
    User.belongsTo(models.Inventario, {
      foreignKey: 'inventario_id',
      as: 'inventario' // Un operador tiene UN inventario
    });
  };

  return User;
};