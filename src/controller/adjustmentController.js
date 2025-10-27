const { adjustmentService } = require("../service");
const { Adjustment } = require("../config/db")?.models;

const getAllAdjustmentsList = async (req, res) => {
  try {
    const { order, column, page, size, date, branchId, ...filters } = req.query;
    const adjustments = await adjustmentService.getAllAdjustments({
      filters,
      branchId,
      date,
      page,
      size,
      column,
      order,
    });
    return res.status(200).send({ data: adjustments });
  } catch (error) {
    console.log("Error occurs while getting the adjustments:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAdjustmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const adjustment = await adjustmentService.getAdjustmentDataById(id);
    return res.status(200).send({ data: adjustment });
  } catch (error) {
    console.log("Error occurs while getting the adjustment by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAdjustmentByDateAndBranch = async (req, res) => {
  try {
    const { date, branchId } = req.query;
    const { id } = req.params;
    const adjustment = await adjustmentService.getAdjustmentByDateAndBranch(
      date,
      branchId
    );
    return res.status(200).send({ data: adjustment });
  } catch (error) {
    console.log("Error occurs while getting the adjustment by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createAdjustment = async (req, res) => {
  try {
    const data = req.body;

    if (!data.branchId || !data.date || !data.quantity) {
      return res.status(400).send({ msg: "required fields are missing" });
    }

    const existingAdjustment = await Adjustment.findOne({
      where: { date: data.date, branchId: data.branchId },
    });
    if (existingAdjustment?.id) {
      data.id = existingAdjustment.id;
      const adjustment = await adjustmentService.updateAdjustmentById(
        existingAdjustment.id,
        {
          data,
          userProfile: req.userProfile,
        }
      );
      return res.status(200).send({ data: adjustment });
    } else {
      const adjustment = await adjustmentService.createAdjustment({
        data,
        userProfile: req.userProfile,
      });
      return res.status(200).send({ data: adjustment });
    }
  } catch (error) {
    console.log("Error occurs while creating the adjustment:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const updateAdjustmentById = async (req, res) => {
  try {
    const data = req.body;
    const { id } = req.params;

    const existingAdjustment = await Adjustment.findOne({
      where: { date: data.date, branchId: data.branchId },
    });

    if (existingAdjustment?.id != id) {
      data.id = existingAdjustment?.id;
      const adjustment = await adjustmentService.updateAdjustmentById(
        existingAdjustment.id,
        {
          data,
          userProfile: req.userProfile,
        }
      );

      const deletedAdjustment = await adjustmentService.deleteAdjustmentById(
        id
      );
      return res.status(200).send({ data: adjustment });
    } else {
      const adjustment = await adjustmentService.updateAdjustmentById(id, {
        data,
        userProfile: req.userProfile,
      });
      return res.status(200).send({ data: adjustment });
    }
  } catch (error) {
    console.log("Error occurs while updating the adjustment by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const deleteAdjustmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const adjustment = await adjustmentService.deleteAdjustmentById(id);
    return res.status(200).send({ data: adjustment });
  } catch (error) {
    console.log("Error occurs while deleting the adjustment by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getBillDetails = async (req, res) => {
  try {
    const { date, branchId } = req.query;
    const { userId } = req.userProfile;
    const adjustment = await adjustmentService.getBillDetails(
      userId,
      branchId,
      date
    );
    return res.status(200).send({ data: adjustment });
  } catch (error) {
    console.log("Error occurs while getting the Bill Details:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getAllAdjustmentsList,
  getAdjustmentById,
  createAdjustment,
  updateAdjustmentById,
  deleteAdjustmentById,
  getBillDetails,
  getAdjustmentByDateAndBranch,
};
