const { appointmentService } = require("../service");

const createAppointment = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const branch = await appointmentService.createAppointments(
      data,
      branchId,
      userId
    );
    return res.status(200).send({ data: branch });
  } catch (error) {
    console.log("Error occurs while creating the branch:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
const getAllAppointments = async (req, res) => {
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

    const branch = await appointmentService.getAllAppointments({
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
    return res.status(200).send({ data: branch });
  } catch (error) {
    console.log("Error occurs while creating the branch:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
const getAppointmentTokenNumber = async (req, res) => {
  try {
    const { date } = req.params;
    const { userId, branchId } = req.userProfile;
    const branch = await appointmentService.getAppointmentTokenNumber(
      branchId,
      date
    );
    return res.status(200).send({ data: branch });
  } catch (error) {
    console.log("Error occurs while creating the branch:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const branch = await appointmentService.getAppointmentById(id);
    return res.status(200).send({ data: branch });
  } catch (error) {
    console.log("Error occurs while creating the Appointment:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
const updateAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, branchId } = req.userProfile;
    const branch = await appointmentService.updateAppointmentById(
      id,
      req.body,
      branchId,
      userId
    );
    return res.status(200).send({ data: branch });
  } catch (error) {
    console.log("Error occurs while update the Appointment:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
module.exports = {
  getAppointmentTokenNumber,
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointmentById,
};
