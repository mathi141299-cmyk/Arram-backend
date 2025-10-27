const { v4: uuidv4 } = require("uuid");

module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "NeetStudent",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      neetMasterId: {
        type: DataTypes.INTEGER,
        field: "neet_master_id",
        allowNull: false,
      },
      customerId: {
        type: DataTypes.INTEGER,
        field: "customer_id",
        allowNull: false,
      },
      registrationNumber: {
        type: DataTypes.STRING,
        field: "registration_number",
      },
      mobileNumber: {
        type: DataTypes.STRING(20),
        field: "mobile_number",
      },
      schoolName: {
        type: DataTypes.STRING,
        field: "school_name",
      },
      schoolLocation: {
        type: DataTypes.STRING,
        field: "school_location",
      },
      schoolType: {
        type: DataTypes.STRING,
        field: "school_type",
      },
      medium: {
        type: DataTypes.STRING,
        field: "medium",
      },
      sslcMark: {
        type: DataTypes.INTEGER,
        field: "sslc_mark",
        allowNull: true,
      },
      neetApplicationNumber: {
        type: DataTypes.STRING,
        field: "neet_application_number",
        allowNull: true,
      },
      reference: {
        type: DataTypes.STRING,
        field: "reference",
        allowNull: true,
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
      tableName: "neet_students",
      timestamps: true,
      underscored: true,
    }
  );
  //currently aadhaar card check was commented
};
