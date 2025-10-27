module.exports = function (sequelize, DataTypes) {
  const Address = sequelize.define(
    "Address",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      address: {
        type: DataTypes.STRING,
        field: "address",
      },
      pinCode: {
        type: DataTypes.STRING(20),
        field: "pin_code",
      },
      villageId: {
        type: DataTypes.INTEGER,
        field: "village_id",
        allowNull: false,
      },
      areaId: {
        type: DataTypes.INTEGER,
        field: "area_id",
        allowNull: false,
      },
      talukId: {
        type: DataTypes.INTEGER,
        field: "taluk_id",
      },
      cityId: {
        type: DataTypes.INTEGER,
        field: "city_id",
      },
      isActive: {
        type: DataTypes.INTEGER,
        field: "is_active",
        allowNull: true,
        defaultValue: 1,
      },
      createdBy: {
        type: DataTypes.INTEGER,
        field: "created_by",
      },
      updatedBy: {
        type: DataTypes.INTEGER,
        field: "updated_by",
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at",
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: "updated_at",
      },
    },
    {
      freezeTableName: true,
      tableName: "addresses",
      timestamps: true,
      underscored: true,
    }
  );

  return Address;
};
