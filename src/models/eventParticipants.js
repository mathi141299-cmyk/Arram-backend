module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "EventParticipant",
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
      },
      eventId: {
        type: DataTypes.INTEGER,
        field: "event_id",
      },
      email: {
        type: DataTypes.STRING,
        field: "email",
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
      tableName: "event_participants",
      timestamps: true,
      underscored: true,
    }
  );
};
