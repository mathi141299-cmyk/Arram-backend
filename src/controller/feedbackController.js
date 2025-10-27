const {
  Area,
  Consultant,
  Reason,
  Section,
  Permission,
  City,
  Taluk,
  DepartmentMaster,
  Branch,
  Bill,
  Appointment,
  CampMaster,
  SpiritualTour,
  Village,
  TourPilgrim,
  Customer,
  Feedback,
} = require("../config/db")?.models;
const moment = require("moment");
const { Op } = require("sequelize");

const { feedbackService } = require("../service");

const getFeedbackList = async (req, res) => {
  try {
    const feedbackList = await feedbackService.getFeedbackList();
    return res.status(200).send({ data: feedbackList });
  } catch (error) {
    console.log("Error occurs while getting the feedbackList:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createFeedback = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;

    const date = moment(data?.date?.$d).format("YYYY-MM-DD");

    if (data?.phoneStatus === "Do Not Disturb") {
      const result = await Customer.update(
        { isCallAvoid: 1 },
        {
          where: { id: data?.customerId },
        }
      );
    } else {
      const result = await Customer.update(
        { isCallAvoid: 0 },
        {
          where: { id: data?.customerId },
        }
      );
    }

    const getFeedback = await Feedback.findOne({
      where: {
        [Op.and]: [
          { module: data?.module },
          { date: date },
          { recordId: data?.recordId },
        ],
      },
      order: [["id", "DESC"]],
      raw: true,
    });

    if (getFeedback?.id !== null && getFeedback?.id !== undefined) {
      // if (
      //   getFeedback?.phoneStatus !== "Do Not Disturb" &&
      //   getFeedback?.feedback !== "Not Satisfied"
      // ) {
      //   data.remarks = null;
      // }
      const feedback = await feedbackService.updateFeedbackById(
        getFeedback?.id,
        data,
        userId
      );
      return res.status(200).send({ data: feedback });
    } else {
      const feedback = await feedbackService.createFeedback(data, userId);
      return res.status(200).send({ data: feedback });
    }
  } catch (error) {
    console.log("Error occurs while creating the feedback:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const updateFeedbackById = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const feedback = await feedbackService.updateFeedbackById(id, data, userId);
    return res.status(200).send({ data: feedback });
  } catch (error) {
    console.log("Error occurs while updating the feedback:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getBillFeedbackHistoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, branchId } = req.userProfile;
    const feedback = await feedbackService.getBillFeedbackHistoryById(id);
    return res.status(200).send({ data: feedback });
  } catch (error) {
    console.log("Error occurs while getting Feedback History:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAppointmentFeedbackHistoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, branchId } = req.userProfile;
    const feedback = await feedbackService.getAppointmentFeedbackHistoryById(
      id
    );
    return res.status(200).send({ data: feedback });
  } catch (error) {
    console.log("Error occurs while getting Feedback History:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getMedicalCampFeedbackHistoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, branchId } = req.userProfile;
    const feedback = await feedbackService.getMedicalCampFeedbackHistoryById(
      id
    );
    return res.status(200).send({ data: feedback });
  } catch (error) {
    console.log("Error occurs while getting Feedback History:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getSpiritualTourFeedbackHistoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, branchId } = req.userProfile;
    const feedback = await feedbackService.getSpiritualTourFeedbackHistoryById(
      id
    );
    return res.status(200).send({ data: feedback });
  } catch (error) {
    console.log("Error occurs while getting Feedback History:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getBillsWithFeedback = async (req, res) => {
  const {
    page,
    size,
    address,
    area,
    order,
    column,
    module,
    fromDate,
    toDate,
    billBranchId,
    panchayatId,
    ...filters
  } = req.query;
  try {
    const { userId, branchId } = req.userProfile;

    const branchIdToFind = billBranchId ? billBranchId : branchId;
    const bills = await feedbackService.getBillsWithFeedback({
      filters,
      page,
      size,
      address,
      area,
      order,
      column,
      branchIdToFind,
      userId,
      module,
      fromDate,
      toDate,
      panchayatId,
    });
    return res.status(200).send({ data: bills });
  } catch (error) {
    console.log("Error occurs while getting bills with feedback:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllBillsWithFeedback = async (req, res) => {
  const {
    page,
    size,
    address,
    area,
    order,
    column,
    module,
    fromDate,
    toDate,
    billBranchId,
    panchayatId,
    ...filters
  } = req.query;
  try {
    const { userId, branchId } = req.userProfile;

    const branchIdToFind = billBranchId ? billBranchId : branchId;
    const bills = await feedbackService.getAllBillsWithFeedback({
      filters,
      page,
      size,
      address,
      area,
      order,
      column,
      branchIdToFind,
      userId,
      module,
      fromDate,
      toDate,
      panchayatId,
    });
    return res.status(200).send({ data: bills });
  } catch (error) {
    console.log("Error occurs while getting bills with feedback:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAppointmentsWithFeedback = async (req, res) => {
  const {
    page,
    size,
    address,
    area,
    order,
    column,
    module,
    fromDate,
    toDate,
    billBranchId,
    panchayatId,
    ...filters
  } = req.query;
  try {
    const { userId, branchId } = req.userProfile;

    const branchIdToFind = billBranchId ? billBranchId : branchId;

    const appointments = await feedbackService.getAppointmentsWithFeedback({
      filters,
      page,
      size,
      address,
      area,
      order,
      column,
      branchIdToFind,
      userId,
      module,
      fromDate,
      toDate,
      panchayatId,
    });
    return res.status(200).send({ data: appointments });
  } catch (error) {
    console.log(
      "Error occurs while getting Appointments With Feedback:",
      error
    );
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllAppointmentsWithFeedback = async (req, res) => {
  const {
    page,
    size,
    address,
    area,
    order,
    column,
    module,
    fromDate,
    toDate,
    billBranchId,
    panchayatId,
    ...filters
  } = req.query;
  try {
    const { userId, branchId } = req.userProfile;

    const branchIdToFind = billBranchId ? billBranchId : branchId;

    const appointments = await feedbackService.getAllAppointmentsWithFeedback({
      filters,
      page,
      size,
      address,
      area,
      order,
      column,
      branchIdToFind,
      userId,
      module,
      fromDate,
      toDate,
      panchayatId,
    });
    return res.status(200).send({ data: appointments });
  } catch (error) {
    console.log(
      "Error occurs while getting Appointments With Feedback:",
      error
    );
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getMedicalCampsWithFeedback = async (req, res) => {
  const {
    page,
    size,
    address,
    area,
    order,
    column,
    module,
    fromDate,
    toDate,
    billBranchId,
    panchayatId,
    ...filters
  } = req.query;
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
      panchayatId,
      location,
      ...filters
    } = req.query;
    const { userId, branchId } = req.userProfile;

    const branchIdToFind = billBranchId ? billBranchId : branchId;

    const medicalCamps = await feedbackService.getMedicalCampsWithFeedback({
      filters,
      page,
      size,
      order,
      column,
      branchIdToFind,
      userId,
      module,
      fromDate,
      toDate,
      panchayatId,
      location,
    });
    return res.status(200).send({ data: medicalCamps });
  } catch (error) {
    console.log(
      "Error occurs while getting all the medical camps with feedback:",
      error
    );
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllMedicalCampsWithFeedback = async (req, res) => {
  const {
    page,
    size,
    address,
    area,
    order,
    column,
    module,
    fromDate,
    toDate,
    billBranchId,
    panchayatId,
    ...filters
  } = req.query;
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
      panchayatId,
      location,
      ...filters
    } = req.query;
    const { userId, branchId } = req.userProfile;

    const branchIdToFind = billBranchId ? billBranchId : branchId;

    const medicalCamps = await feedbackService.getAllMedicalCampsWithFeedback({
      filters,
      page,
      size,
      order,
      column,
      branchIdToFind,
      userId,
      module,
      fromDate,
      toDate,
      panchayatId,
      location,
    });
    return res.status(200).send({ data: medicalCamps });
  } catch (error) {
    console.log(
      "Error occurs while getting all the medical camps with feedback:",
      error
    );
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getSpiritualToursPilgrimsWithFeedback = async (req, res) => {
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
      panchayatId,
      destination,
      ...filters
    } = req.query;

    const { userId, branchId } = req.userProfile;

    const branchIdToFind = billBranchId ? billBranchId : branchId;

    const spiritualTours =
      await feedbackService.getSpiritualToursPilgrimsWithFeedback({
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
        panchayatId,
        destination,
      });

    return res.status(200).send({ data: spiritualTours });
  } catch (error) {
    console.log(
      "Error occurs while getting the all spiritual tours with feedback:",
      error
    );
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllSpiritualToursPilgrimsWithFeedback = async (req, res) => {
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
      panchayatId,
      destination,
      ...filters
    } = req.query;

    const { userId, branchId } = req.userProfile;

    const branchIdToFind = billBranchId ? billBranchId : branchId;

    const spiritualTours =
      await feedbackService.getAllSpiritualToursPilgrimsWithFeedback({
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
        panchayatId,
        destination,
      });

    return res.status(200).send({ data: spiritualTours });
  } catch (error) {
    console.log(
      "Error occurs while getting the all spiritual tours with feedback:",
      error
    );
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getFeedbackList,
  createFeedback,
  updateFeedbackById,
  getBillFeedbackHistoryById,
  getAppointmentFeedbackHistoryById,
  getMedicalCampFeedbackHistoryById,
  getSpiritualTourFeedbackHistoryById,
  getBillsWithFeedback,
  getAllBillsWithFeedback,
  getAppointmentsWithFeedback,
  getAllAppointmentsWithFeedback,
  getMedicalCampsWithFeedback,
  getAllMedicalCampsWithFeedback,
  getSpiritualToursPilgrimsWithFeedback,
  getAllSpiritualToursPilgrimsWithFeedback,
};
