module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "Area",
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
        allowNull: false,
      },
      isActive: {
        type: DataTypes.INTEGER,
        field: "is_active",
        allowNull: true,
        defaultValue: 1,
      },
      talukId: {
        type: DataTypes.INTEGER,
        field: "taluk_id",
        allowNull: false,
      },
      cityId: {
        type: DataTypes.INTEGER,
        field: "city_id",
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
      tableName: "areas",
      timestamps: true,
      underscored: true,
    }
  );
};
