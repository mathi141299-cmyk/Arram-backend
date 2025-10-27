const { donationsService } = require("../service");

const getAllDonationsList = async (req, res) => {
  try {
    const {
      order,
      column,
      page,
      size,
      date,
      sourceId,
      amount,
      modeOfPayment,
      ...filters
    } = req.query;
    const donations = await donationsService.getAllDonations({
      filters,
      date,
      sourceId,
      amount,
      modeOfPayment,
      page,
      size,
      column,
      order,
    });
    return res.status(200).send({ data: donations });
  } catch (error) {
    console.log("Error occurs while getting the donations:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getDonationById = async (req, res) => {
  try {
    const { id } = req.params;
    const donation = await donationsService.getDonationDataById(id);
    return res.status(200).send({ data: donation });
  } catch (error) {
    console.log("Error occurs while getting the donation by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createDonation = async (req, res) => {
  try {
    const data = req.body;

    if (!data.sourceId || !data.date || !data.modeOfPayment || !data.amount) {
      return res.status(400).send({ msg: "required fields are missing" });
    }
    const donation = await donationsService.createDonation({
      data,
      userProfile: req.userProfile,
    });
    return res.status(200).send({ data: donation });
  } catch (error) {
    console.log("Error occurs while creating the donation:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const updateDonationById = async (req, res) => {
  try {
    const data = req.body;
    const { id } = req.params;

    const donation = await donationsService.updateDonationByDonationId(id, {
      data,
      userProfile: req.userProfile,
    });
    return res.status(200).send({ data: donation });
  } catch (error) {
    console.log("Error occurs while updating the donation by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const deleteDonationById = async (req, res) => {
  try {
    const { id } = req.params;

    const donation = await donationsService.deleteDonationByDonationId(id);
    return res.status(200).send({ data: donation });
  } catch (error) {
    console.log("Error occurs while deleting the donation by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getAllDonationsList,
  getDonationById,
  createDonation,
  updateDonationById,
  deleteDonationById,
};
