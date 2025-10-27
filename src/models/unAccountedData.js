module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "UnAccountedData",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      module: {
        type: DataTypes.STRING,
        field: "module",
        allowNull: false,
      },
      branchId: {
        type: DataTypes.STRING,
        field: "branch_id",
        allowNull: false,
      },
      count: {
        type: DataTypes.INTEGER,
        field: "count",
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
      tableName: "un_accounted_data",
      timestamps: true,
      underscored: true,
    }
  );
};
