const { AppConfiguration } = require("../config/db")?.models;
const getPriceConfiguration = async () => {
  try {
    return await AppConfiguration.findAll({
      attributes: {
        exclude: ["createdAt", "updatedAt"],
      },
    });
  } catch (error) {
    console.log("Error while getting all customers:", error);
    throw error;
  }
};

module.exports = {
  getPriceConfiguration,
};
