module.exports = function (sequelize, DataTypes) {
    return sequelize.define(
      "EventMaster",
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
        isActive: {
          type: DataTypes.INTEGER,
          field: "is_active",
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
        tableName: "event_master",
        timestamps: true,
        underscored: true,
      }
    );
  };
  