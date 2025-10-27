const { masterService } = require("../service");
const getAllMasterArea = async (req, res) => {
  try {
    const list = await masterService.getAllMasterAreaList();
    return res.status(200).send({ data: list });
  } catch (error) {
    console.log("Error while getting all area list:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllTaluk = async (req, res) => {
  try {
    const taluk = await masterService.getAllTaluk();
    return res.status(200).send({ data: taluk });
  } catch (error) {
    console.log("Error occurs while creating the taluk:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createCity = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const city = await masterService.createCity(data, userId);
    return res.status(200).send({ data: city });
  } catch (error) {
    console.log("Error occurs while creating the city:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllCity = async (req, res) => {
  try {
    const city = await masterService.getAllCity();
    return res.status(200).send({ data: city });
  } catch (error) {
    console.log("Error occurs while creating the city:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllConsultant = async (req, res) => {
  try {
    const list = await masterService.getAllConsultantList();
    return res.status(200).send({ data: list });
  } catch (error) {
    console.log("Error while getting all consultant list:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
const getAllDepartment = async (req, res) => {
  try {
    const list = await masterService.getAllDepartmentList();
    return res.status(200).send({ data: list });
  } catch (error) {
    console.log("Error while getting all Department  list:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
const getAllReason = async (req, res) => {
  try {
    const list = await masterService.getAllReasonList();
    return res.status(200).send({ data: list });
  } catch (error) {
    console.log("Error while getting all reason list:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllSection = async (req, res) => {
  try {
    const list = await masterService.getAllSectionList();
    return res.status(200).send({ data: list });
  } catch (error) {
    console.log("Error while getting all reason list:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createSection = async (req, res) => {
  try {
    const data = req.body;
    // const { userId, branchId } = req.userProfile;
    const section = await masterService.createSection(data);
    return res.status(200).send({ data: section });
  } catch (error) {
    console.log("Error occurs while creating the area:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllPermission = async (req, res) => {
  try {
    const list = await masterService.getAllPermissionList();
    return res.status(200).send({ data: list });
  } catch (error) {
    console.log("Error while getting all reason list:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createPermission = async (req, res) => {
  try {
    const data = req.body;
    // const { userId, branchId } = req.userProfile;
    const permission = await masterService.createPermission(data);
    return res.status(200).send({ data: permission });
  } catch (error) {
    console.log("Error occurs while creating the area:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getPermissionDetailById = async (req, res) => {
  try {
    const { id } = req.params;
    const permission = await masterService.getPermissionDetailById(id);
    return res.status(200).send({ data: permission });
  } catch (error) {
    console.log("Error occurs while getting the spiritual tour by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllBranches = async (req, res) => {
  try {
    const list = await masterService.getAllBranches();
    return res.status(200).send({ data: list });
  } catch (error) {
    console.log("Error while getting all area list:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getTotalReport = async (req, res) => {
  try {
    const list = await masterService.getTotalReport();
    return res.status(200).send({ data: list });
  } catch (error) {
    console.log("Error while getting all area list:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createVillage = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const village = await masterService.createVillage(data, userId, branchId);
    return res.status(200).send({ data: village });
  } catch (error) {
    console.log("Error occurs while creating the area:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllVillage = async (req, res) => {
  try {
    const { page, size, search } = req.query;

    const village = await masterService.getAllVillage(page, size, search);
    return res.status(200).send({ data: village });
  } catch (error) {
    console.log("Error occurs while creating the city:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllSources = async (req, res) => {
  try {
    const sources = await masterService.getAllSources();
    return res.status(200).send({ data: sources });
  } catch (error) {
    console.log("Error occurs while getting sources:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllExpensesCategory = async (req, res) => {
  try {
    const expensesCategory = await masterService.getAllExpensesCategory();
    return res.status(200).send({ data: expensesCategory });
  } catch (error) {
    console.log("Error occurs while getting expenses category:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getAllMasterArea,
  getAllCity,
  createCity,
  getAllTaluk,
  getAllConsultant,
  getAllReason,
  getAllSection,
  createSection,
  getAllPermission,
  createPermission,
  getPermissionDetailById,
  getAllDepartment,
  getAllBranches,
  getTotalReport,
  createVillage,
  getAllVillage,
  getAllSources,
  getAllExpensesCategory,
};
