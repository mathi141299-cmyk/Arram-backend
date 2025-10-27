module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "Event",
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
      date: {
        type: DataTypes.DATEONLY,
        field: "date",
        allowNull: false,
      },
      location: {
        type: DataTypes.STRING,
        field: "location",
        allowNull: false,
      },
      eventMasterId: {
        type: DataTypes.INTEGER,
        field: "event_master_id",
        allowNull: false,
      },
      isActive: {
        type: DataTypes.INTEGER,
        field: "is_active",
        default: 1,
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
      tableName: "events",
      timestamps: true,
      underscored: true,
    }
  );
};
