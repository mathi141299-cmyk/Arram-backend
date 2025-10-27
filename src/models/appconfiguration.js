module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "AppConfiguration",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      key: {
        type: DataTypes.STRING,
        field: "key",
      },
      value: {
        type: DataTypes.STRING,
        field: "value",
      },
      type: {
        type: DataTypes.STRING,
        field: "type",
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
      tableName: "app_configuration",
      timestamps: true,
      underscored: true,
    }
  );
};
