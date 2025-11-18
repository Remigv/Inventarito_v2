module.exports = (sequelize, DataTypes) => {
  const Alumno = sequelize.define('Alumno', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    rut: { type: DataTypes.STRING, allowNull: false, unique: true },
    nombre: { type: DataTypes.STRING, allowNull: false },
    apellido: { type: DataTypes.STRING, allowNull: false },
    carrera: { type: DataTypes.STRING },
    fecha_creacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, {
    tableName: 'tb_alumnos',
    timestamps: false
  });
  return Alumno;
};