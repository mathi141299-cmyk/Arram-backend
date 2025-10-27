module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "NeetMaster",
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
      date: {
        type: DataTypes.DATEONLY,
        field: "date",
      },
      location: {
        type: DataTypes.STRING,
        field: "location",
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
      tableName: "neet_master",
      timestamps: true,
      underscored: true,
    }
  );
};
