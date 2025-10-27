const { appConfigurationService } = require("../service");

const getPriceConfiguration = async () => {
  try {
    const list = await appConfigurationService.getPriceConfiguration();
    return res.status(200).send({ data: list });
  } catch (error) {
    console.log("Error while getting all area list:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = { getPriceConfiguration };
