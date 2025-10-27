module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    "SpiritualTour",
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
      noOfSeats: {
        type: DataTypes.INTEGER,
        field: "no_of_seats",
      },
      date: {
        type: DataTypes.DATEONLY,
        field: "date",
      },
      location: {
        type: DataTypes.STRING,
        field: "location",
      },
      organizerName: {
        type: DataTypes.STRING,
        field: "organizer_name",
      },
      contactNumber: {
        type: DataTypes.STRING,
        field: "contact_number",
      },
      location: {
        type: DataTypes.STRING,
        field: "location",
      },
      areaId: {
        type: DataTypes.INTEGER,
        field: "area_id",
        allowNull: false,
      },
      branchId: {
        type: DataTypes.INTEGER,
        field: "branch_id",
        allowNull: true,
      },
      createdBy: {
        type: DataTypes.INTEGER,
        field: "created_by",
      },
      updatedBy: {
        type: DataTypes.INTEGER,
        field: "updated_by",
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at",
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: "updated_at",
      },
    },
    {
      freezeTableName: true,
      tableName: "spiritual_tours",
      timestamps: true,
      underscored: true,
    }
  );
};
