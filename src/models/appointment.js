module.exports = function (sequelize, DataTypes) {
  const Appointment = sequelize.define(
    "Appointment",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      customerId: {
        type: DataTypes.UUID,
        field: "customer_id",
        allowNull: false,
      },
      reasonId: {
        type: DataTypes.INTEGER,
        field: "reason_id",
      },
      consultantId: {
        type: DataTypes.INTEGER,
        field: "consultant_id",
        allowNull: true,
      },
      bp: {
        type: DataTypes.STRING,
        field: "bp",
      },
      branchId: {
        type: DataTypes.INTEGER,
        field: "branch_id",
        allowNull: false,
      },
      weight: {
        type: DataTypes.STRING,
        field: "weight",
      },
      height: {
        type: DataTypes.STRING,
        field: "height",
      },
      temperature: {
        type: DataTypes.STRING,
        field: "temperature",
      },
      bmi: {
        type: DataTypes.STRING,
        field: "bmi",
      },
      paymentType: {
        type: DataTypes.STRING,
        field: "payment_type",
      },
      status: {
        type: DataTypes.STRING,
        field: "status",
      },
      date: {
        type: DataTypes.DATEONLY,
        field: "date",
      },
      tokenNo: {
        type: DataTypes.INTEGER,
        field: "token_no",
      },
      consultationFee: {
        type: DataTypes.DECIMAL,
        field: "consultation_fee",
        allowNull: true,
      },
      campId: {
        type: DataTypes.INTEGER,
        field: "camp_id",
      },
      type: {
        type: DataTypes.STRING,
        field: "type",
      },
      text: {
        type: DataTypes.STRING,
        field: "text",
      },
      department_id: {
        type: DataTypes.INTEGER,
        field: "department_id",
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
      tableName: "appointments",
      timestamps: true,
      underscored: true,
    }
  );

  return Appointment;
};
