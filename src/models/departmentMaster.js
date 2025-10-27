module.exports = function (sequelize, DataTypes) {
  const DepartmentMaster = sequelize.define(
    "DepartmentMaster",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      name: {
        type: DataTypes.STRING,
        field: "name",
      },
      isType: {
        type: DataTypes.INTEGER,
        field: "is_type",
        allowNull: false,
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at",
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: "updated_at",
      },
      createdBy: {
        type: DataTypes.INTEGER,
        field: "created_by",
      },
      updatedBy: {
        type: DataTypes.INTEGER,
        field: "updated_by",
      },
    },
    {
      freezeTableName: true,
      tableName: "department_master",
      timestamps: true,
      underscored: true,
    }
  );

  return DepartmentMaster;
};
