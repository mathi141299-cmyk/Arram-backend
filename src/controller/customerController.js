const { customerService } = require("../service");

const getAllCustomers = async (req, res) => {
  try {
    const { page, size, pinCode, area, order, column, search, ...filters } =
      req.query;
    const { userId, branchId } = req.userProfile;
    const customers = await customerService.getAllCustomersData({
      filters,
      page,
      size,
      pinCode,
      area,
      order,
      column,
      search,
      branchId,
      userId,
    });
    return res.status(200).send({ data: customers });
  } catch (error) {
    console.log("Error while getting all customers:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await customerService.getCustomerDataById(id);
    return res.status(200).send({ data: customer });
  } catch (error) {
    console.log("Error while getting customer by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createCustomer = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    if (!data.name || !data.mobile) {
      return res.status(400).send({
        message: `${
          !data.mobile && !data.name
            ? "name and mobile are is mandatory fields"
            : !data.mobile
            ? "mobile is mandatory field"
            : "name is mandatory field"
        } `,
      });
    }
    const customer = await customerService.createCustomer(
      data,
      branchId,
      userId
    );
    return res.status(200).send({ data: customer });
  } catch (error) {
    console.log("Error while creating customer:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const updateCustomerById = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const { userId, branchId } = req.userProfile;
    const result = await customerService.updateCustomerById(
      id,
      data,
      userId
    );
    return res.status(200).send({ data: result });
  } catch (error) {
    console.log("Error while updating customer:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const deleteCustomerById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await customerService.destroyCustomerById(id);
    return res.status(200).send({ data: result });
  } catch (error) {
    console.log("Error while deleting customer:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getCustomerNameAndMobile = async (req, res) => {
  try {
    const { type, value } = req.query;
    const customerList = await customerService.getCustomerNameAndMobileBySearch(
      type,
      value
    );
    return res.status(200).send({ data: customerList });
  } catch (error) {
    console.log("Error while getting customer's list:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomerById,
  deleteCustomerById,
  getCustomerNameAndMobile,
};
