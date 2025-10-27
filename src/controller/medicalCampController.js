const { medicalCampService } = require("../service");
const {
  CampMaster,
} = require("../config/db")?.models;

const getAllMedicalCampAppointment = async (req, res) => {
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
      ...filters
    } = req.query;
    const { userId, branchId } = req.userProfile;

    const branchIdToFind = billBranchId ? billBranchId : branchId;

    const appointments =
      await medicalCampService.getAllMedicalCampAppointmentData({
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
      });

    return res.status(200).send({ data: appointments });
  } catch (error) {
    console.log(
      "Error occurs while getting all the medical camps appointments:",
      error
    );
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getMedicalCampAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const appointment =
      await medicalCampService.getMedicalCampAppointmentByCampId(id);
    return res.status(200).send({ data: appointment });
  } catch (error) {
    console.log(
      "Error occurs while getting the medical camp appointment by id:",
      error
    );
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createMedicalAppointmentCamp = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const appointment =
      await medicalCampService.createMedicalCampAppointmentMaster(
        data,
        branchId,
        userId
      );
    return res.status(200).send({ data: appointment });
  } catch (error) {
    console.log(
      "Error occurs while creating the medical camp appointment:",
      error
    );
    return res.status(500).send({ message: error?.message || "" });
  }
};

const updateMedicalAppointmentCampById = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const appointment =
      await medicalCampService.updateMedicalAppointmentCampById(
        id,
        data,
        branchId,
        userId
      );
    return res.status(200).send({ data: appointment });
  } catch (error) {
    console.log(
      "Error occurs while updating the medical camp appointment by id:",
      error
    );
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllMedicalCamp = async (req, res) => {
  try {
    const { page, size, column, order, date, type, department, ...filters } =
      req.query;
    const medicalCamps = await medicalCampService.getAllMedicalCampData({
      page,
      size,
      column,
      order,
      date,
      type,
      department,
      ...filters,
    });
    return res.status(200).send({ data: medicalCamps });
  } catch (error) {
    console.log("Error occurs while getting the medical camps:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getMedicalCampById = async (req, res) => {
  try {
    const { id } = req.params;

    const medicalCamp = await medicalCampService.getMedicalCampById(id);
    return res.status(200).send({ data: medicalCamp });
  } catch (error) {
    console.log("Error occurs while getting the medical camp by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createMedicalCamp = async (req, res) => {
  try {
    const data = req.body;
    const { userId } = req.userProfile;

    if (!data.location || !data.date || !data.type_id) {
      return res.status(400).send({ msg: "required fields are missing" });
    }

    const existingCamp = await CampMaster.findOne({
      where: {
        date: data.date,
        type_id: data.type_id,
        location: data.location,
      },
    });

    if (existingCamp && existingCamp?.id) {
      const medicalCamp = await medicalCampService.updateMedicalCampById(
        existingCamp.id,
        data,
        userId
      );
      return res.status(200).send({ data: medicalCamp });
    } else {
      const medicalCamp = await medicalCampService.createCampMaster(
        data,
        userId
      );
      return res.status(200).send({ data: medicalCamp });
    }
  } catch (error) {
    console.log("Error occurs while getting the medical camp by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
const updateMedicalCampById = async (req, res) => {
  try {
    const data = req.body;
    const { id } = req.params;
    const { userId } = req.userProfile;

    const medicalCamp = await medicalCampService.updateMedicalCampById(
      id,
      data,
      userId
    );
    return res.status(200).send({ data: medicalCamp });
  } catch (error) {
    console.log("Error occurs while getting the medical camp by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getMedicalCampByDate = async (req, res) => {
  try {
    const data = req.query;
    const medicalCamps = await medicalCampService.getMedicalCampListByDate(
      data
    );
    return res.status(200).send({ data: medicalCamps });
  } catch (error) {
    console.log("Error occurs while getting the medical camp by date:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getAllMedicalCampAppointment,
  getMedicalCampAppointmentById,
  createMedicalAppointmentCamp,
  updateMedicalAppointmentCampById,
  getMedicalCampByDate,
  getAllMedicalCamp,
  getMedicalCampById,
  createMedicalCamp,
  updateMedicalCampById,
};
