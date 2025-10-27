module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "Permission",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      userId: {
        type: DataTypes.INTEGER,
        field: "user_id",
        allowNull: false,
      },
      sectionId: {
        type: DataTypes.INTEGER,
        field: "section_id",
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
      tableName: "permissions",
      timestamps: true,
      underscored: true,
    }
  );
};
