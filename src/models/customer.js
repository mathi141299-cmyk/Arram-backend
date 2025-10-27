const { v4: uuidv4 } = require("uuid");

module.exports = function (sequelize, DataTypes) {
  const Customer = sequelize.define(
    "Customer",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        field: "id",
      },
      name: {
        type: DataTypes.STRING,
        field: "name",
      },
      mobile: {
        type: DataTypes.STRING(20),
        field: "mobile",
      },
      branchId: {
        type: DataTypes.INTEGER,
        field: "branch_id",
        allowNull: false,
      },
      aadhaarNo: {
        type: DataTypes.STRING(20),
        field: "aadhaar_no",
        // validate: {
        //   isAadhaar(value) {
        //     if (!(value.length <= 14 && value.length >= 12)) {
        //       throw new Error("Aadhaar number must be 14 characters long.");
        //     }
        //   },
        // },
      },
      dob: {
        type: DataTypes.DATEONLY,
        field: "dob",
      },
      age: {
        type: DataTypes.INTEGER,
        field: "age",
      },
      gender: {
        type: DataTypes.STRING,
        field: "gender",
      },
      addressId: {
        type: DataTypes.INTEGER,
        field: "address_id",
        allowNull: false,
      },
      isCallAvoid: {
        type: DataTypes.INTEGER,
        field: "is_call_avoid",
        allowNull: true,
        defaultValue: 0,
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
      tableName: "customers",
      timestamps: true,
      underscored: true,
    }
  );
  //currently aadhaar card check was commented

  Customer.addHook("beforeCreate", async (instance, options) => {
    let uniqueIdFound = false;
    while (!uniqueIdFound) {
      const potentialId = uuidv4();
      const existingModel = await Customer.findOne({
        where: { id: potentialId },
      });
      if (!existingModel) {
        instance.id = potentialId;
        uniqueIdFound = true;
      }
    }
  });

  return Customer;
};
