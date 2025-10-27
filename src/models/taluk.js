module.exports = function (sequelize, DataTypes) {
    return sequelize.define(
      "Taluk",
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
        tableName: "taluks",
        timestamps: true,
        underscored: true,
      }
    );
  };
  