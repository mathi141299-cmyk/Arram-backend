module.exports = function (sequelize, DataTypes) {
  const Bill = sequelize.define(
    "Bill",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      quantity: {
        type: DataTypes.INTEGER,
        field: "quantity",
      },
      price: {
        type: DataTypes.INTEGER,
        field: "price",
      },
      amount: {
        type: DataTypes.INTEGER,
        field: "amount",
      },
      customerId: {
        type: DataTypes.UUID,
        field: "customer_id",
      },
      branchId: {
        type: DataTypes.INTEGER,
        field: "branch_id",
        allowNull: false,
      },
      userId: {
        type: DataTypes.INTEGER,
        field: "user_id",
        allowNull: false,
      },
      tokenNo: {
        type: DataTypes.INTEGER,
        field: "token_no",
      },
      isActive: {
        type: DataTypes.INTEGER,
        field: "is_active",
        allowNull: true,
        defaultValue: 1,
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
      tableName: "bills",
      timestamps: true,
      underscored: true,
    }
  );

  return Bill;
};
