module.exports = function (sequelize, DataTypes) {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      name: {
        type: DataTypes.STRING,
        field: "name",
      },
      userName: {
        type: DataTypes.STRING,
        field: "user_name",
        allowNull: false,
        unique: true,
      },
      mobile: {
        type: DataTypes.STRING(20),
        field: "mobile",
        allowNull: false,
        unique: true,
      },
      branchId: {
        type: DataTypes.INTEGER,
        field: "branch_id",
        allowNull: false,
      },
      addressId: {
        type: DataTypes.INTEGER,
        field: "address_id",
        allowNull: false,
      },
      password: {
        type: DataTypes.STRING,
        field: "password",
        allowNull: false,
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
      tableName: "users",
      timestamps: true,
      underscored: true,
    }
  );

  return User;
};
