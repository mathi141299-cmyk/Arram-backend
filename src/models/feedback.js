module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "Feedback",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      phoneStatus: {
        type: DataTypes.STRING,
        field: "phone_status",
      },
      feedback: {
        type: DataTypes.STRING,
        field: "feedback",
      },
      remarks: {
        type: DataTypes.STRING,
        field: "remarks",
      },
      module: {
        type: DataTypes.STRING,
        field: "module",
      },
      recordId: {
        type: DataTypes.INTEGER,
        field: "record_id",
      },
      customerId: {
        type: DataTypes.UUID,
        field: "customer_id",
      },
      date: {
        type: DataTypes.DATEONLY,
        field: "date",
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
      tableName: "feedback",
      timestamps: true,
      underscored: true,
    }
  );
};
