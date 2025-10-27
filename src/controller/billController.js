const { billService } = require("../service");

const createBill = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const bill = await billService.createBillData(data, branchId, userId);
    return res.status(200).send({ data: bill });
  } catch (error) {
    console.log("Error occurs while creating the bill:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getAllBills = async (req, res) => {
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
    const branch = await billService.getAllBillsData({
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


const getBillById = async (req, res) => {
  const { id } = req.params;
  try {
    const branch = await billService.getBillById(id);
    return res.status(200).send({ data: branch });
  } catch (error) {
    console.log("Error occurs while creating the branch:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const updateBillById = async (req, res) => {
  const { id } = req.params;
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const bill = await billService.updateBillById(id, data, branchId, userId);
    return res.status(200).send({ data: bill });
  } catch (error) {
    console.log("Error occurs while creating the bill:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  createBill,
  getAllBills,
  getBillById,
  updateBillById,
};
