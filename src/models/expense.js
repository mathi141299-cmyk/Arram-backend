module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "Expense",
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
      sourceId: {
        type: DataTypes.STRING,
        field: "source_id",
        allowNull: false,
      },
      categoryId: {
        type: DataTypes.STRING,
        field: "category_id",
        allowNull: false,
      },
      modeOfPayment: {
        type: DataTypes.STRING,
        field: "mode_of_payment",
        allowNull: false,
      },
      amount: {
        type: DataTypes.INTEGER,
        field: "amount",
        allowNull: false,
      },
      remarks: {
        type: DataTypes.STRING,
        field: "remarks",
      },
      branchId: {
        type: DataTypes.INTEGER,
        field: "branch_id",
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
      tableName: "expenses",
      timestamps: true,
      underscored: true,
    }
  );
};
