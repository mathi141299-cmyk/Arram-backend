const { spiritualTourService } = require("../service");

const getAllSpiritualTours = async (req, res) => {
  try {
    const {
      page,
      size,
      order,
      column,
      module,
      fromDate,
      toDate,
      billBranchId,
      date,
      panchayat,
      ...filters
    } = req.query;
    const { userId, branchId } = req.userProfile;

    const branchIdToFind = billBranchId ? billBranchId : branchId;

    const spiritualTours = await spiritualTourService.getAllSpiritualToursData({
      page,
      size,
      order,
      column,
      filters,
      branchIdToFind,
      userId,
      module,
      fromDate,
      toDate,
      date,
      panchayat,
    });
    return res.status(200).send({ data: spiritualTours });
  } catch (error) {
    console.log("Error occurs while getting the all spiritual tours:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getSpiritualTourById = async (req, res) => {
  try {
    const { id } = req.params;
    const spiritualTour = await spiritualTourService.getSpiritualTourDataById(
      id
    );
    return res.status(200).send({ data: spiritualTour });
  } catch (error) {
    console.log("Error occurs while getting the spiritual tour by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createSpiritualTour = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const spiritualTour = await spiritualTourService.createSpiritualTourData(
      data,
      branchId,
      userId
    );
    return res.status(200).send({ data: spiritualTour });
  } catch (error) {
    console.log("Error occurs while creating the spiritual tour:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
const updateMedicalCampById = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    await spiritualTourService.updateMedicalCamp(id, data, branchId, userId);
    return res.status(200).send({ data: "Updated SuccessFully!" });
  } catch (error) {
    console.log("Error occurs while updating the medical camp:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
const deleteSpiritualPilgrim = async (req, res) => {
  try {
    const { spiritualTourId, customerId } = req.params;
    await spiritualTourService.deleteSpiritualTourPilgrim(
      spiritualTourId,
      customerId
    );
    return res.status(200).send({ data: "Delete SuccessFully!" });
  } catch (error) {
    console.log("Error occurs while Delete the medical camp:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
const deleteSpiritualTourById = async (req, res) => {
  try {
    const { id } = req.params;
    await spiritualTourService.deleteSpiritualTourById(id);
    return res.status(200).send({ data: "Delete SuccessFully!" });
  } catch (error) {
    console.log("Error occurs while Delete the medical camp:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
module.exports = {
  createSpiritualTour,
  getAllSpiritualTours,
  getSpiritualTourById,
  updateMedicalCampById,
  deleteSpiritualPilgrim,
  deleteSpiritualTourById,
};
