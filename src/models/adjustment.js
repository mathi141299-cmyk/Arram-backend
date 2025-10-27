module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "Adjustment",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      date: {
        type: DataTypes.DATEONLY,
        field: "date",
        allowNull: false,
      },
      quantity: {
        type: DataTypes.INTEGER,
        field: "quantity",
        allowNull: false,
      },
      branchId: {
        type: DataTypes.INTEGER,
        field: "branch_id",
        allowNull: false,
      },
      remarks: {
        type: DataTypes.STRING,
        field: "remarks",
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
      tableName: "adjustments",
      timestamps: true,
      underscored: true,
    }
  );
};
