const { neetMasterService } = require("../../service");

const getAllNeetMasterList = async (req, res) => {
  try {
    const { order, column, page, size, search, ...filters } = req.query;
    const neetMaster = await neetMasterService.getAllNeetMasterList({
      filters,
      page,
      size,
      column,
      order,
      search,
    });
    return res.status(200).send({ data: neetMaster });
  } catch (error) {
    console.log("Error occurs while getting the neet master:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getNeetMasterById = async (req, res) => {
  try {
    const { id } = req.params;
    const neetMaster = await neetMasterService.getNeetMasterById(id);
    return res.status(200).send({ data: neetMaster });
  } catch (error) {
    console.log("Error occurs while getting the neet master by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createNeetMaster = async (req, res) => {
  try {
    const data = req.body;

    if (!data?.date || !data?.name || !data?.location) {
      return res.status(400).send({ msg: "required fields are missing" });
    }
    const neetMaster = await neetMasterService.createNeetMaster({
      data,
      userProfile: req.userProfile,
    });
    return res.status(200).send({ data: neetMaster });
  } catch (error) {
    console.log("Error occurs while creating the  neet master:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const updateNeetMasterById = async (req, res) => {
  try {
    const data = req.body;
    const { id } = req.params;

    const neetMaster = await neetMasterService.updateNeetMasterById(id, {
      data,
      userProfile: req.userProfile,
    });
    return res.status(200).send({ data: neetMaster });
  } catch (error) {
    console.log("Error occurs while updating the  neet master by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const deleteNeetMasterById = async (req, res) => {
  try {
    const { id } = req.params;

    const neetMaster = await neetMasterService.deleteNeetMasterById(id);
    return res.status(200).send({ data: neetMaster });
  } catch (error) {
    console.log("Error occurs while deleting the  neet master by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getAllNeetMasterList,
  getNeetMasterById,
  createNeetMaster,
  updateNeetMasterById,
  deleteNeetMasterById,
};
