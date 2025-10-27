const { neetStudentService } = require("../../service");

const getAllNeetStudentsList = async (req, res) => {
  try {
    const { order, column, page, size, ...filters } = req.query;
    const neetStudent = await neetStudentService.getAllNeetStudentsList({
      filters,
      page,
      size,
      column,
      order,
    });
    return res.status(200).send({ data: neetStudent });
  } catch (error) {
    console.log("Error occurs while getting the neet student:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getNeetStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const neetStudent = await neetStudentService.getNeetStudentById(id);
    return res.status(200).send({ data: neetStudent });
  } catch (error) {
    console.log("Error occurs while getting the neet student by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createNeetStudent = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;

    if (
      !data?.studentData?.neetMasterId ||
      !data?.customerData?.mobile ||
      !data?.customerData?.name ||
      !data?.customerData?.address?.villageId
    ) {
      return res.status(400).send({ msg: "required fields are missing" });
    }

    const neetStudent = await neetStudentService.createNeetStudent(
      data,
      userId,
      branchId
    );
    return res.status(200).send({ data: neetStudent });
  } catch (error) {
    console.log("Error occurs while creating the neet student:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const updateNeetStudentById = async (req, res) => {
  try {
    const data = req.body;
    const { id } = req.params;
    const { userId, branchId } = req.userProfile;

    const neetStudent = await neetStudentService.updateNeetStudentById(
      id,
      data,
      userId,
      branchId
    );
    return res.status(200).send({ data: neetStudent });
  } catch (error) {
    console.log("Error occurs while updating the neet student by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const deleteNeetStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    const neetStudent = await neetStudentService.deleteNeetStudentById(id);
    return res.status(200).send({ data: neetStudent });
  } catch (error) {
    console.log("Error occurs while deleting the neet student by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getAllNeetStudentsList,
  getNeetStudentById,
  createNeetStudent,
  updateNeetStudentById,
  deleteNeetStudentById,
};
