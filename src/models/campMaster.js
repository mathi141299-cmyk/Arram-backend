module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "CampMaster",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      type_id: {
        type: DataTypes.INTEGER,
        field: "type_id",
      },
      // department_id: {
      //   type: DataTypes.INTEGER,
      //   field: "department_id",
      // },
      date: {
        type: DataTypes.DATEONLY,
        field: "date",
      },
      location: {
        type: DataTypes.STRING,
        field: "location",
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
      tableName: "camp_master",
      timestamps: true,
      underscored: true,
    }
  );
};
