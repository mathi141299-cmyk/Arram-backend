const { Address, Area, City, Branch, Village } =
  require("../config/db")?.models;

const createBranch = async (data, branchId, userId) => {
  try {
    const branchData = { ...data, createdBy: userId, updatedBy: userId };
    const branch = await Branch.create(branchData);
    return branch;
  } catch (error) {
    console.log("Error occurs while creating the branch:", error);
    throw error;
  }
};

const createAddress = async (data, branchId, userId) => {
  try {
    const addressData = { ...data, createdBy: userId, updatedBy: userId };
    const address = await Address.create(addressData);
    return address;
  } catch (error) {
    console.log("Error occurs while creating the address:", error);
    throw error;
  }
};

const updateAddress = async (id, data, userId) => {
  try {
    const addressData = {
      ...data,
      // createdBy: userId,
      updatedBy: userId,
    };
    const address = await Address.update(addressData, { where: { id: id } });
    return address;
  } catch (error) {
    console.log("Error occurs while updating the address:", error);
    throw error;
  }
};

const createArea = async (data, branchId, userId) => {
  try {
    const areaData = { ...data };
    const area = await Area.create(areaData);
    return area;
  } catch (error) {
    console.log("Error occurs while creating the area:", error);
    throw error;
  }
};

module.exports = {
  createBranch,
  createAddress,
  createArea,
  updateAddress,
};
