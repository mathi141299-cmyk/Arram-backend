const { Op, Sequelize } = require("sequelize");
const { getFormedFilters, getPagination } = require("../../util");
const { createAddress, updateAddress } = require("./../addressService");
const { createCustomer, updateCustomerById } = require("./../customerService");

const { NeetMaster, NeetStudent, Customer, Address, Village, Area } =
  require("../../config/db")?.models;

const getAllNeetStudentsList = async ({
  filters,
  column,
  order,
  page,
  size,
}) => {
  try {
    const {
      name,
      mobile,
      area,
      neetMasterName,
      neetMasterDate,
      neetMasterLocation,
    } = filters;
    const { limit, offset } = getPagination(page, size);
    const sort = [];

    if (["schoolName"].includes(column)) {
      sort.push([column, order]);
    }

    if (["name", "mobile", "dob"].includes(column)) {
      sort.push([{ model: Customer, as: "customer" }, column, order]);
    }

    if (["area"].includes(column)) {
      sort.push([
        { model: Customer, as: "customer" },
        { model: Address, as: "address" },
        { model: Area, as: "area" },
        "name",
        order,
      ]);
    }

    if (["neetMasterName"].includes(column)) {
      sort.push([{ model: NeetMaster, as: "neetMaster" }, "name", order]);
    }
    if (["neetMasterDate"].includes(column)) {
      sort.push([{ model: NeetMaster, as: "neetMaster" }, "date", order]);
    }
    if (["neetMasterLocation"].includes(column)) {
      sort.push([{ model: NeetMaster, as: "neetMaster" }, "location", order]);
    }

    const customerWhereCondition = {};

    if (name) {
      customerWhereCondition.name = { [Op.iLike]: `%${name}%` };
    }
    if (mobile) {
      customerWhereCondition.mobile = { [Op.iLike]: `%${mobile}%` };
    }

    const areaWhereCondition = {};

    if (area) {
      areaWhereCondition.name = { [Op.iLike]: `%${area}%` };
    }

    const neetMasterWhereCondition = {};

    if (neetMasterName) {
      neetMasterWhereCondition.name = { [Op.iLike]: `%${neetMasterName}%` };
    }

    if (neetMasterDate) {
      neetMasterWhereCondition.date = neetMasterDate;
    }

    if (neetMasterLocation) {
      neetMasterWhereCondition.location = {
        [Op.iLike]: `%${neetMasterLocation}%`,
      };
    }

    const isRequired =
      Object.keys(customerWhereCondition).length > 0 ||
      Object.keys(areaWhereCondition).length > 0 ||
      Object.keys(neetMasterWhereCondition).length > 0;

    const neetStudent = await NeetStudent.findAndCountAll({
      include: [
        {
          model: Customer,
          as: "customer",
          where: customerWhereCondition,
          required: isRequired,
          include: [
            {
              model: Address,
              as: "address",
              required: isRequired,
              include: [
                {
                  model: Village,
                  as: "village",
                  required: isRequired,
                },
                {
                  model: Area,
                  as: "area",
                  where: areaWhereCondition,
                  required: isRequired,
                },
              ],
            },
          ],
        },
        {
          model: NeetMaster,
          as: "neetMaster",
          where: neetMasterWhereCondition,
          required: isRequired,
        },
      ],
      limit,
      offset,
      order: sort,
    });

    const allNeetStudent = await NeetStudent.findAll({
      include: [
        {
          model: Customer,
          as: "customer",
          where: customerWhereCondition,
          required: isRequired,
          include: [
            {
              model: Address,
              as: "address",
              required: isRequired,
              include: [
                {
                  model: Village,
                  as: "village",
                  required: isRequired,
                },
                {
                  model: Area,
                  as: "area",
                  where: areaWhereCondition,
                  required: isRequired,
                },
              ],
            },
          ],
        },
        {
          model: NeetMaster,
          as: "neetMaster",
          where: neetMasterWhereCondition,
          required: isRequired,
        },
      ],
      order: sort,
    });

    return { ...neetStudent, count: allNeetStudent?.length };
  } catch (error) {
    console.log("Error occurs while getting the neet student:", error);
    throw error;
  }
};

const getNeetStudentById = async (id) => {
  try {
    const neetStudent = await NeetStudent.findOne({
      where: { id },
      include: [
        {
          model: Customer,
          as: "customer",
          include: [
            {
              model: Address,
              as: "address",
              include: [
                {
                  model: Village,
                  as: "village",
                },
                {
                  model: Area,
                  as: "area",
                },
              ],
            },
          ],
        },
        { model: NeetMaster, as: "neetMaster" },
      ],
    });

    return neetStudent;
  } catch (error) {
    console.log("Error occurs while getting the neet student by id:", error);
    throw error;
  }
};

const createNeetStudent = async (data, userId, branchId) => {
  try {
    let customerData = data?.customerData;
    let studentData = data?.studentData;

    const customer = await Customer.findOne({
      where: { name: customerData.name, mobile: customerData.mobile },
    });

    if (customer && customer.id) {
      customerData.address.id = customer.addressId;
      await updateCustomerById(customer.id, customerData, userId);
      studentData.customerId = customer.id;
    } else {
      const newCustomer = await createCustomer(customerData, branchId, userId);
      studentData.customerId = newCustomer.id;
    }

    const neetStudentData = {
      ...studentData,
      // userId: userId,
    };
    const neetStudent = await NeetStudent.create(neetStudentData);
    return neetStudent;
  } catch (error) {
    console.log("Error occurs while creating the neet student:", error);
    throw error;
  }
};

const updateNeetStudentById = async (id, data, userId, branchId) => {
  try {
    let customerData = data?.customerData;
    let studentData = data?.studentData;
    const neetStudentData = {
      ...studentData,
      // userId: userId,
    };

    if (studentData?.customerId) {
      const updateCustomer = await updateCustomerById(
        studentData.customerId,
        customerData,
        userId
      );
    }

    const neetStudent = await NeetStudent.update(neetStudentData, {
      where: { id },
    });

    return neetStudent;
  } catch (error) {
    console.log("Error occurs while updating the neet student by id:", error);
    throw error;
  }
};

const deleteNeetStudentById = async (id) => {
  try {
    const neetStudent = await NeetStudent.destroy({
      where: { id },
    });

    return neetStudent;
  } catch (error) {
    console.log("Error occurs while deleting the neet student:", error);
    throw error;
  }
};

module.exports = {
  getAllNeetStudentsList,
  getNeetStudentById,
  createNeetStudent,
  updateNeetStudentById,
  deleteNeetStudentById,
};
