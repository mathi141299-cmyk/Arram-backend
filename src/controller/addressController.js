const { addressService } = require("../service");

const createBranch = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const branch = await addressService.createBranch(data, userId, branchId);
    return res.status(200).send({ data: branch });
  } catch (error) {
    console.log("Error occurs while creating the branch:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createAddress = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const address = await addressService.createAddress(data, userId, branchId);
    return res.status(200).send({ data: address });
  } catch (error) {
    console.log("Error occurs while creating the address:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createArea = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const area = await addressService.createArea(data, userId, branchId);
    return res.status(200).send({ data: area });
  } catch (error) {
    console.log("Error occurs while creating the area:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};



module.exports = {
  createBranch,
  createAddress,
  createArea,
};
