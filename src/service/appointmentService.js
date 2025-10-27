const { getFormedFilters, getPagination, adminIds } = require("../util");
const { updateAddress } = require("./addressService");
const { createCustomer, updateCustomerById } = require("./customerService");
const { Op } = require("sequelize");
const moment = require("moment");

const {
  Appointment,
  Customer,
  Address,
  Area,
  City,
  Consultant,
  Reason,
  Branch,
  Village,
  Taluk,
} = require("../config/db")?.models;

const createAppointment = async (data, branchId, userId) => {
  try {
    let tokenNo = 1;
    const prevAppointment = await Appointment.findOne({
      where: { date: data.date },
    });

    if (prevAppointment) {
      tokenNo = prevAppointment.tokenNo + 1;
    }
    data.tokenNo = tokenNo;
    data.branchId = branchId;
    data.userId = branchId;
    return await Appointment.create(data);
  } catch (error) {
    console.log("Error occurs while creating the appointment:", error);
    throw error;
  }
};

const createAppointments = async (data, branchId, userId) => {
  try {
    let tokenNo = 1;
    const customerData = {
      ...data,
      address: data.address,
    };

    const customer = await Customer.findOne({
      where: {
        [Op.and]: [{ name: data?.name }, { mobile: data?.mobile }],
      },
    });

    if (customer && customer.id) {
      (customerData.address.id = customer?.addressId),
        await updateCustomerById(customer.id, customerData, userId);
      data.appointment.customerId = customer.id;
    } else {
      const newCustomer = await createCustomer(customerData, branchId, userId);
      data.appointment.customerId = newCustomer.id;
    }

    const appointmentData = { ...data.appointment };
    const prevAppointment = await Appointment.findOne({
      where: { date: data.appointment.date, campId: null, branchId },
      order: [["createdAt", "DESC"]],
    });
    if (prevAppointment) {
      tokenNo = prevAppointment.tokenNo + 1;
    }
    appointmentData.tokenNo = tokenNo;
    appointmentData.branchId = branchId;
    appointmentData.createdBy = userId;
    appointmentData.updatedBy = userId;
    return await Appointment.create(appointmentData);
  } catch (error) {
    console.log("Error occurs while creating the address:", error);
    throw error;
  }
};
const getAllAppointments = async ({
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
}) => {
  try {
    const { limit, offset } = getPagination(page, size);

    const appointmentFilters = getFormedFilters({
      reason: filters.reason,
      status: filters.status,
    });

    const customerFilters = getFormedFilters({
      name: filters.name,
      mobile: filters.mobile,
    });

    const addressFilter = address
      ? { address: { [Op.iLike]: `%${address}%` } }
      : {};

    const areaFilter = area ? { name: { [Op.iLike]: `%${area}%` } } : {};

    let appointmentSort = [];

    if (["status", "date", "tokenNo"].includes(column)) {
      appointmentSort.push([column, order]);
    }

    if (["reason"].includes(column)) {
      appointmentSort.push([{ model: Reason, as: "reason" }, "name", order]);
    }

    if (["doctor"].includes(column)) {
      appointmentSort.push([
        { model: Consultant, as: "consultant" },
        "name",
        order,
      ]);
    }

    if (["name", "mobile", "gender", "age"].includes(column)) {
      appointmentSort.push([
        { model: Customer, as: "customer" },
        column,
        order,
      ]);
    }

    if (["address"].includes(column)) {
      appointmentSort.push([
        { model: Customer, as: "customer" },
        { model: Address, as: "address" },
        column,
        order,
      ]);
    }

    if (["area"].includes(column)) {
      appointmentSort.push([
        { model: Customer, as: "customer" },
        { model: Address, as: "address" },
        { model: Area, as: "area" },
        "name",
        order,
      ]);
    }

    if (["branch"].includes(column)) {
      appointmentSort.push([{ model: Branch, as: "branch" }, "name", order]);
    }

    appointmentSort.push(["date", "DESC"], ["tokenNo", "DESC"]);

    if (filters.gender) {
      customerFilters.gender = filters.gender;
    }

    if (filters.date) {
      appointmentFilters.date = filters.date;
    }

    const whereCondition = {};

    if (!adminIds?.includes(Number(userId))) {
      whereCondition.branchId = branchIdToFind;
    }

    const selectedFromDate = moment.utc(fromDate).format("YYYY-MM-DD");
    const selectedToDate = moment.utc(toDate).format("YYYY-MM-DD");

    if (fromDate !== undefined && toDate === undefined) {
      whereCondition.date = {
        [Op.gte]: selectedFromDate,
      };
    }

    if (toDate !== undefined && fromDate === undefined) {
      if (!whereCondition.date) {
        whereCondition.date = {};
      }
      whereCondition.date[Op.lte] = selectedToDate;
    }

    if (
      toDate !== undefined &&
      fromDate !== undefined &&
      selectedFromDate !== selectedToDate
    ) {
      if (!whereCondition.date) {
        whereCondition.date = {};
      }

      whereCondition.date[Op.between] = [selectedFromDate, selectedToDate];
    }

    if (
      toDate !== undefined &&
      fromDate !== undefined &&
      selectedFromDate === selectedToDate
    ) {
      if (!whereCondition.date) {
        whereCondition.date = {};
      }
      whereCondition.date = selectedFromDate;
    }

    const areaWhereCondition = {};

    if (area) {
      areaWhereCondition.name = { [Op.iLike]: `%${area}%` };
    }

    if (panchayatId) {
      areaWhereCondition.id = panchayatId;
    }

    const isRequired =
      Object.keys(areaWhereCondition).length > 0 ||
      Object.keys(customerFilters).length > 0 ||
      // Object.keys(appointmentFilters).length > 0 ||
      Object.keys(addressFilter).length > 0;

    // console.log(
    //   "mnmnmn areaWhereCondition,customerFilters, addressFilter,isRequired from mainTwo",
    //   areaWhereCondition,
    //   customerFilters,
    //   addressFilter,
    //   isRequired
    // );

    const appointmentBills = await Appointment.findAndCountAll({
      where: {
        ...whereCondition,
        ...appointmentFilters,
        tokenNo: { [Op.ne]: null },
        campId: null,
      },
      include: [
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          include: [
            {
              model: Address,
              as: "address",
              where: addressFilter,
              required: isRequired,
              include: [
                {
                  model: Area,
                  as: "area",
                  where: areaWhereCondition,
                  required: isRequired,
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
        },
        {
          model: Consultant,
          as: "consultant",
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
        },
        {
          model: Reason,
          as: "reason",
          required: isRequired,
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
        },
        {
          model: Branch,
          as: "branch",
        },
      ],
      attributes: {
        exclude: ["customer_id"],
      },
      limit,
      offset,
      order: appointmentSort,
    });

    const transformedData = appointmentBills.rows.map((items) => {
      const item = items.toJSON();

      return {
        Branch: item?.branch?.name,
        Date: moment(item?.date).format("DD-MM-YYYY"),
        Patient: item?.customer?.name,
        Mobile: item?.customer?.mobile,
        Panchayat: item?.customer?.address?.area?.name,
        Reason: item?.reason?.name,
        Doctor: item?.consultant?.name,
        "Token No": item?.tokenNo,
      };
    });

    const allAppointments = await Appointment.findAll({
      where: {
        ...whereCondition,
        ...appointmentFilters,
        tokenNo: { [Op.ne]: null },
        campId: null,
      },
      include: [
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          include: [
            {
              model: Address,
              as: "address",
              where: addressFilter,
              required: isRequired,
              include: [
                {
                  model: Area,
                  as: "area",
                  where: areaWhereCondition,
                  required: isRequired,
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
        },
        {
          model: Consultant,
          as: "consultant",
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
        },
        {
          model: Reason,
          as: "reason",
          required: isRequired,
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
        },
        {
          model: Branch,
          as: "branch",
        },
      ],
      attributes: {
        exclude: ["customer_id"],
      },
      order: appointmentSort,
    });

    return {
      ...appointmentBills,
      transformedData: transformedData,
      count: allAppointments?.length,
    };
  } catch (error) {
    console.log("Error occurs while creating the address:", error);
    throw error;
  }
};
const getAppointmentTokenNumber = async (branchId, date) => {
  return await Appointment.findOne({
    where: { date, campId: null, branchId },
    order: [["createdAt", "DESC"]],
    attributes: {
      exclude: [
        "customerId",
        "customer_id",
        "updatedAt",
        "isActive",
        "date",
        "status",
        "paymentType",
        "bmi",
        "temperature",
        "sugarTest",
        "height",
        "weight",
        "bp",
        "consultant",
        "reason",
        "token_no",
      ],
    },
  });
};
const getAppointmentById = async (id) => {
  const appointment = await Appointment.findOne({
    where: { customerId: id },
    include: [
      {
        model: Customer,
        as: "customer",
        attributes: {
          exclude: ["createdAt", "updatedAt"],
        },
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
          },
        ],
      },
      {
        model: Consultant,
        as: "consultant",
        attributes: {
          exclude: ["createdAt", "updatedAt"],
        },
      },
      {
        model: Reason,
        as: "reason",
        attributes: {
          exclude: ["createdAt", "updatedAt"],
        },
      },
    ],
    attributes: {
      exclude: ["customer_id", "createdAt", "updatedAt"],
    },
  });

  const customerAreaName = appointment?.customer?.address?.area.toJSON();
  const customerVillage = appointment?.customer?.address?.village?.id;

  let villageData;

  if (!customerVillage) {
    villageData = await Village.findOne({
      where: { name: customerAreaName.name },
    });
  }

  return {
    ...appointment.toJSON(),
    villageData: villageData ? villageData.toJSON() : null,
  };
};

const updateAppointmentById = async (id, data, branchId, userId) => {
  try {
    let tokenNo = 1;
    // if (data.address) {
    //   await updateAddress(data?.address?.id, data.address);
    // }
    if (id) {
      await updateCustomerById(id, data, userId);
    }
    const prevAppointment = await Appointment.findOne({
      where: { date: data.appointment.date, customerId: id },
    });
    const prevDateAppointment = await Appointment.findOne({
      where: { date: data.appointment.date, branchId },
      order: [["createdAt", "DESC"]],
    });
    if (prevAppointment) {
      tokenNo = prevAppointment.tokenNo;
    } else if (prevDateAppointment) {
      tokenNo = prevDateAppointment.tokenNo + 1;
    } else {
      tokenNo = tokenNo;
    }
    const appointmentData = {
      ...data.appointment,
      tokenNo,
      branchId: branchId,
      updatedBy: userId,
    };
    const appointment = await Appointment.update(appointmentData, {
      where: { id: data.appointment.id },
    });
    return appointment;
  } catch (error) {
    console.log("Error occurs while updating the appointment by id:", error);
    throw error;
  }
};

module.exports = {
  createAppointments,
  getAllAppointments,
  getAppointmentTokenNumber,
  getAppointmentById,
  createAppointment,
  updateAppointmentById,
};
