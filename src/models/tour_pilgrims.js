module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "TourPilgrim",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      customerId: {
        type: DataTypes.INTEGER,
        field: "customer_id",
      },
      branchId: {
        type: DataTypes.INTEGER,
        field: "branch_id",
        allowNull: true,
      },
      spiritualTourId: {
        type: DataTypes.INTEGER,
        field: "spiritual_tour_id",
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
      tableName: "tour_pilgrims",
      timestamps: true,
      underscored: true,
    }
  );
};
