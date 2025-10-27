const { Op } = require("sequelize");
const { getPagination, getFormedFilters } = require("../util");
const { createAddress, updateAddress } = require("./addressService");
const sequelize = require("../config/db");

const address = require("../models/address");

const { Customer, Address, Area, City, Village, Taluk } =
  require("../config/db")?.models;

const getAllCustomersData = async ({
  filters = {},
  page,
  size,
  pinCode,
  area,
  order,
  column,
  search,
  branchId,
  userId,
}) => {
  try {
    const { limit, offset } = getPagination(page, size);
    const formedFilters = getFormedFilters(filters);
    const addressFilter = pinCode
      ? { pinCode: { [Op.iLike]: `%${pinCode}%` } }
      : {};
    const areaFilter = area ? { name: { [Op.iLike]: `%${area}%` } } : {};
    const customerSearch = search
      ? {
          [Op.or]: [
            { name: { [Op.iLike]: `%${search}%` } },
            {
              [Op.or]: [
                {
                  [Op.and]: [
                    { mobile: { [Op.iLike]: `%${search}%` } },
                    { mobile: { [Op.notILike]: `%${"000000"}%` } },
                  ],
                },
                { name: { [Op.iLike]: `%${"aaa"}%` } },
              ],
            },
          ],
        }
      : {};

    let customerSort = [];

    if (["name", "mobile", "aadhaarNo", "gender"].includes(column)) {
      customerSort.push([column, order]);
    }

    if (["pinCode"].includes(column)) {
      customerSort.push([{ model: Address, as: "address" }, column, order]);
    }

    if (["area"].includes(column)) {
      customerSort.push([
        { model: Address, as: "address" },
        { model: Area, as: "area" },
        "name",
        order,
      ]);
    }

    column ? customerSort : customerSort.push(["createdAt", "DESC"]);

    const customers = await Customer.findAndCountAll({
      where: {
        ...customerSearch,
        ...formedFilters,
      },
      include: [
        {
          where: addressFilter,
          model: Address,
          as: "address",
          required: false,
          include: [
            {
              model: Village,
              as: "village",
              include: [
                {
                  model: Area,
                  as: "area",
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                  required: false,
                  include: [
                    {
                      model: Taluk,
                      as: "taluk",
                      attributes: {
                        exclude: ["createdAt", "updatedAt"],
                      },
                    },
                    {
                      model: City,
                      as: "city",
                      attributes: {
                        exclude: ["createdAt", "updatedAt"],
                      },
                    },
                  ],
                },
              ],
              attributes: {
                exclude: ["createdAt", "updatedAt"],
              },
            },
            {
              where: areaFilter,
              model: Area,
              as: "area",
              attributes: {
                exclude: ["createdAt", "updatedAt"],
              },
            },
            {
              model: City,
              as: "city",
              required: false,
              attributes: {
                exclude: ["createdAt", "updatedAt"],
              },
            },
          ],
          attributes: {
            exclude: [
              "area_id",
              "areaId",
              "cityId",
              "city_id",
              "createdAt",
              "updatedAt",
            ],
          },
        },
      ],
      attributes: {
        exclude: ["addressId", "address_id", "createdAt", "updatedAt"],
      },
      limit,
      offset,
      order: customerSort,
    });
    return customers;
  } catch (error) {
    console.log("Error while getting all customers:", error);
    throw error;
  }
};

const getCustomerDataById = async (id) => {
  try {
    const customer = await Customer.findOne({
      where: { id },
      include: [
        {
          model: Address,
          as: "address",
          include: [
            {
              model: Village,
              as: "village",
              attributes: {
                exclude: ["createdAt", "updatedAt"],
              },
            },
            {
              model: Area,
              as: "area",
              attributes: {
                exclude: ["createdAt", "updatedAt"],
              },
              include: [
                {
                  model: Taluk,
                  as: "taluk",
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
                {
                  model: City,
                  as: "city",
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
              ],
            },
            {
              model: City,
              as: "city",
              attributes: {
                exclude: ["createdAt", "updatedAt"],
              },
            },
          ],
          attributes: {
            exclude: [
              "area_id",
              "areaId",
              "cityId",
              "city_id",
              "createdAt",
              "updatedAt",
            ],
          },
        },
      ],
      attributes: {
        exclude: ["addressId", "address_id", "createdAt", "updatedAt"],
      },
    });

    const customerAreaName = customer?.address?.area.toJSON();
    const customerVillage = customer?.address?.village?.id;

    let villageData;

    if (!customerVillage) {
      villageData = await Village.findOne({
        where: { name: customerAreaName.name },
      });
    }

    return {
      ...customer.toJSON(),
      villageData: villageData ? villageData.toJSON() : null,
    };
  } catch (error) {
    console.log("Error while getting the customer:", error);
    throw error;
  }
};

const createCustomer = async (data, branchId, userId) => {
  try {
    if (data.address) {
      data.address.createdBy = userId;
      // data.address.updatedBy = userId;
      const address = await createAddress(data.address, branchId, userId);
      data.addressId = address.id;
    }
    const customerData = {
      ...data,
      branchId: branchId,
      createdBy: userId,
      // updatedBy: userId,
    };
    const customer = await Customer.create(customerData);
    return customer;
  } catch (error) {
    console.log("Error while creating the customer:", error);
    throw error;
  }
};

const updateCustomerById = async (id, data, userId) => {
  try {
    if (data.address) {
      // data.address.createdBy = userId;
      data.address.updatedBy = userId;
      await updateAddress(data?.address?.id, data.address, userId);
    }
    const customerData = {
      ...data,
      // branchId: branchId,
      // createdBy: userId,
      updatedBy: userId,
    };
    const result = await Customer.update(customerData, { where: { id: id } });
    return result;
  } catch (error) {
    console.log("Error while updating the customer:", error);
    throw error;
  }
};

const destroyCustomerById = async (id) => {
  try {
    const result = await Customer.destroy({ where: { id } });
    return result;
  } catch (error) {
    console.log("Error while deleting the customer:", error);
    throw error;
  }
};

const getCustomerNameAndMobileBySearch = async (field, value) => {
  try {
    const customersList = await Customer.findAll({
      where: {
        [field]: { [Op.iLike]: `%${value}%` },
      },
      attributes: [
        "id",
        [sequelize.literal(`name || ' - ' || mobile`), "name"],
      ],
      raw: true,
    });
    return customersList;
  } catch (error) {
    console.log(
      "Error occurs while getting the customers name and mobile:",
      error
    );
    throw error;
  }
};

module.exports = {
  getAllCustomersData,
  getCustomerDataById,
  createCustomer,
  updateCustomerById,
  destroyCustomerById,
  getCustomerNameAndMobileBySearch,
};
