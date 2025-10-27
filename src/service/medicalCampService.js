const {
  CampMaster,
  Customer,
  Appointment,
  Address,
  Reason,
  Consultant,
  Area,
  City,
  DepartmentMaster,
  Branch,
  Village,
  Taluk,
} = require("../config/db")?.models;
const { Op, where, Sequelize } = require("sequelize");
const {
  createAppointment,
  updateAppointmentById,
} = require("./appointmentService");
const { createCustomer, updateCustomerById } = require("./customerService");
const { getPagination, getFormedFilters } = require("../util");
const sequelize = require("../config/db");
const moment = require("moment");

const getAllMedicalCampAppointmentData = async ({
  filters,
  page,
  size,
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
    const customerFilters = getFormedFilters({
      name: filters.name,
      mobile: filters.mobile,
    });
    const campFilters = getFormedFilters({
      location: filters.campLocation,
    });

    const departmentFilters = getFormedFilters({
      name: filters.type,
    });

    let medicalCampSort = [];

    // if (["status", "date", "tokenNo"].includes(column)) {
    //   appointmentSort.push([column, order]);
    // }

    if (["typeID", "type"].includes(column)) {
      medicalCampSort.push([
        { model: CampMaster, as: "camp" },
        { model: DepartmentMaster, as: "type" },
        "isType",
        order,
      ]);
    }

    if (["department"].includes(column)) {
      medicalCampSort.push([
        { model: CampMaster, as: "camp" },
        { model: DepartmentMaster, as: "department" },
        "name",
        order,
      ]);
    }

    if (["location", "campLocation"].includes(column)) {
      medicalCampSort.push([
        { model: CampMaster, as: "camp" },
        "location",
        order,
      ]);
    }

    if (["name", "mobile", "aadhaarNo"].includes(column)) {
      medicalCampSort.push([
        { model: Customer, as: "customer" },
        column,
        order,
      ]);
    }

    if (["area", "branch"].includes(column)) {
      medicalCampSort.push([
        { model: Customer, as: "customer" },
        { model: Address, as: "address" },
        { model: Area, as: "area" },
        "name",
        order,
      ]);
    }

    if (["reason"].includes(column)) {
      medicalCampSort.push([{ model: Reason, as: "reason" }, "name", order]);
    }

    if (["date", "tokenNo"].includes(column)) {
      medicalCampSort.push([column, order]);
    }

    medicalCampSort.push(
      ["campId", "DESC"],
      ["date", "DESC"],
      ["tokenNo", "DESC"]
    );

    const whereCondition = {};

    const selectedFromDate = moment.utc(fromDate).format("YYYY-MM-DD");
    const selectedToDate = moment.utc(toDate).format("YYYY-MM-DD");

    if (fromDate !== undefined && toDate === undefined) {
      whereCondition.date = {
        [Op.gte]: `${selectedFromDate} 00:00:00`,
      };
    }

    if (toDate !== undefined && fromDate === undefined) {
      if (!whereCondition.date) {
        whereCondition.date = {};
      }
      whereCondition.date[Op.lte] = `${selectedToDate} 23:59:59`;
    }

    if (toDate !== undefined && fromDate !== undefined) {
      if (!whereCondition.date) {
        whereCondition.date = {};
      }

      whereCondition.date[Op.between] = [
        `${selectedFromDate} 00:00:00`,
        `${selectedToDate} 23:59:59`,
      ];
    }

    const areaWhereCondition = {};

    if (panchayatId) {
      areaWhereCondition.id = panchayatId;
    }

    const isRequired =
      Object.keys(areaWhereCondition).length > 0 ||
      Object.keys(customerFilters).length > 0 ||
      Object.keys(campFilters).length > 0 ||
      Object.keys(departmentFilters).length > 0;

    const medicalCamps = await Appointment.findAndCountAll({
      where: {
        [Op.not]: {
          campId: null,
        },
        ...whereCondition,
      },
      include: [
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          // attributes: [],
          required: isRequired,
          include: [
            {
              model: Address,
              as: "address",
              // where: addressFilter,
              required: isRequired,
              include: [
                {
                  model: Area,
                  as: "area",
                  where: areaWhereCondition,
                  // where: { id: "47" },
                  required: isRequired,
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
                {
                  model: City,
                  as: "city",
                  required: isRequired,
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
              ],
            },
          ],
        },
        {
          model: CampMaster,
          as: "camp",
          where: campFilters,
          required: isRequired,
          include: [
            // {
            //   model: DepartmentMaster,
            //   as: "department",
            // },
            {
              model: DepartmentMaster,
              as: "type",
              where: departmentFilters,
              required: isRequired,
            },
          ],
          attributes: [],
        },
        {
          model: Reason,
          as: "reason",
        },
        {
          model: Branch,
          as: "branch",
        },
      ],
      attributes: [
        [sequelize.col("Appointment.id"), "appointmentId"],
        [sequelize.col("camp.id"), "id"],
        [sequelize.col("customer.name"), "name"],
        [sequelize.col("customer.mobile"), "mobile"],
        [sequelize.col("customer.aadhaar_no"), "aadhaarNo"],
        // [sequelize.col("camp.department.id"), "department_id"],
        // [sequelize.col("camp.department.name"), "department"],
        [sequelize.col("camp.type.id"), "type_id"],
        [sequelize.col("camp.type.name"), "type"],
        [sequelize.col("Appointment.date"), "date"],
        [sequelize.col("camp.location"), "location"],
        [sequelize.col("Appointment.token_no"), "tokenNo"],
      ],
      limit,
      offset,
      order: medicalCampSort,
    });

    const allMedicalCampAppointments = await Appointment.findAll({
      where: {
        [Op.not]: {
          campId: null,
        },
        ...whereCondition,
      },
      include: [
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          // attributes: [],
          required: isRequired,
          include: [
            {
              model: Address,
              as: "address",
              // where: addressFilter,
              required: isRequired,
              include: [
                {
                  model: Area,
                  as: "area",
                  where: areaWhereCondition,
                  // where: { id: "47" },
                  required: isRequired,
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
                {
                  model: City,
                  as: "city",
                  required: isRequired,
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
              ],
            },
          ],
        },
        {
          model: CampMaster,
          as: "camp",
          where: campFilters,
          required: isRequired,
          include: [
            // {
            //   model: DepartmentMaster,
            //   as: "department",
            // },
            {
              model: DepartmentMaster,
              as: "type",
              where: departmentFilters,
              required: isRequired,
            },
          ],
          attributes: [],
        },
        {
          model: Reason,
          as: "reason",
        },
        {
          model: Branch,
          as: "branch",
        },
      ],
      order: medicalCampSort,
    });

    return {
      ...medicalCamps,
      count: allMedicalCampAppointments?.length,
    };
  } catch (error) {
    console.log(
      "Error occurs while getting all the camps appointments:",
      error
    );
    throw error;
  }
};

const getMedicalCampAppointmentByCampId = async (id) => {
  try {
    const medicalCamp = await Appointment.findOne({
      where: { id: id },
      include: [
        {
          model: Customer,
          as: "customer",
          attributes: {
            exclude: ["createdAt", "updatedAt", "address_id", "addressId"],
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
              attributes: {
                exclude: ["createdAt", "updatedAt", "area_id", "city_id"],
              },
            },
          ],
        },
        {
          model: CampMaster,
          as: "camp",
          include: [
            // {
            //   model: DepartmentMaster,
            //   as: "department",
            // },
            {
              model: DepartmentMaster,
              as: "type",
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
        exclude: [
          "createdAt",
          "updatedAt",
          "customer_id",
          "camp_id",
          "customerId",
          "campId",
        ],
      },
    });

    const customerAreaName = medicalCamp?.customer?.address?.area.toJSON();
    const customerVillage = medicalCamp?.customer?.address?.village?.id;

    let villageData;

    if (!customerVillage) {
      villageData = await Village.findOne({
        where: { name: customerAreaName.name },
      });
    }

    const appointmentData = {
      id: medicalCamp.id,
      reason: medicalCamp.reason,
      consultant: medicalCamp.consultant,
      bp: medicalCamp.bp,
      weight: medicalCamp.weight,
      height: medicalCamp.height,
      sugarTest: medicalCamp.sugarTest,
      temperature: medicalCamp.temperature,
      bmi: medicalCamp.bmi,
      paymentType: medicalCamp.paymentType,
      status: medicalCamp.status,
      date: medicalCamp.date,
      tokenNo: medicalCamp.tokenNo,
      isActive: medicalCamp.isActive,
      department: medicalCamp?.department_id,
    };

    const customerData = {
      id: medicalCamp.customer.id,
      name: medicalCamp.customer.name,
      mobile: medicalCamp.customer.mobile,
      aadhaarNo: medicalCamp.customer.aadhaarNo,
      dob: medicalCamp.customer.dob,
      age: medicalCamp.customer.age,
      gender: medicalCamp.customer.gender,
      address: medicalCamp.customer.address,
      isActive: medicalCamp.customer.isActive,
    };

    const campData = {
      id: medicalCamp.camp.id,
      name: medicalCamp.camp.name,
      date: medicalCamp.camp.date,
      location: medicalCamp.camp.location,
      // department: medicalCamp.camp?.department?.id,
      type: medicalCamp.camp?.type?.id,
    };

    return {
      appointment: appointmentData,
      customer: customerData,
      medicalCamp: campData,
      villageData: villageData ? villageData.toJSON() : null,
    };
  } catch (error) {
    console.log(
      "Error occurs while getting the camp appointment by id:",
      error
    );
    throw error;
  }
};

const createCampMaster = async (data, userId) => {
  try {
    const campMasterData = {
      ...data,
      createdBy: userId,
    };
    const campMaster = await CampMaster.create(campMasterData);
    return campMaster;
  } catch (error) {
    console.log("Error occurs while creating the camp master:", error);
    throw error;
  }
};

const createMedicalCampAppointmentMaster = async (data, branchId, userId) => {
  try {
    if (data.customer) {
      const customer = await Customer.findOne({
        where: {
          [Op.and]: [
            { name: data?.customer?.name },
            { mobile: data?.customer?.mobile },
          ],
        },
      });

      if (customer && customer.id) {
        data.customer.address.id = customer?.addressId;
        await updateCustomerById(customer.id, data.customer);
        data.appointment.customerId = customer.id;
      } else {
        const newCustomer = await createCustomer(
          data.customer,
          branchId,
          userId
        );
        data.appointment.customerId = newCustomer.id;
      }
    }

    const medicalCampId = data?.medicalCamp?.id;

    // const medicalCamp = await CampMaster.findOne({
    //   where: {
    //     [Op.and]: [
    //       {
    //         department_id: data?.medicalCamp?.department_id,
    //       },
    //       {
    //         type_id: data?.medicalCamp?.type_id,
    //       },
    //       {
    //         date: data?.medicalCamp?.date,
    //       },
    //       { location: data?.medicalCamp?.location },
    //     ],
    //   },
    // });

    // if (medicalCamp && medicalCamp.id) {
    //   medicalCampId = medicalCamp.id;
    // } else {
    //   const newMedicalCamp = await createCampMaster(data?.medicalCamp, userId);
    //   medicalCampId = newMedicalCamp.id;
    // }

    // const isPatientAlreadyHaveAppointmentForThisMedicalCampDate =
    //   await Appointment.findOne({
    //     where: {
    //       date: data?.appointment?.date,
    //       campId: medicalCampId,
    //       customerId: data?.appointment?.customerId,
    //     },
    //     order: [["createdAt", "DESC"]],
    //   });

    let tokenNo = 1;
    const prevAppointment = await Appointment.findOne({
      where: {
        date: data?.appointment?.date,
        campId: medicalCampId,
      },
      order: [["createdAt", "DESC"]],
    });

    if (prevAppointment) {
      tokenNo = prevAppointment.tokenNo + 1;
    }

    data.appointment.tokenNo = tokenNo;
    data.appointment.branchId = branchId;
    data.appointment.userId = userId;
    data.appointment.campId = medicalCampId;
    data.appointment.createdBy = userId;

    if (data?.appointment) {
      return await Appointment.create(data?.appointment);
    }

    // return medicalCamp;
  } catch (error) {
    console.log(
      "Error occurs while creating the medical camp appointment:",
      error
    );
    throw error;
  }
};

const updateMedicalAppointmentCampById = async (id, data, branchId, userId) => {
  try {
    if (data.customer) {
      const customer = await Customer.findOne({
        where: {
          [Op.and]: [
            { name: data?.customer?.name },
            { mobile: data?.customer?.mobile },
          ],
        },
      });

      if (customer && customer.id) {
        await updateCustomerById(customer.id, data.customer);
        data.customer.id = customer.id;
      } else {
        delete data?.customer?.address?.id;
        delete data?.customer?.id;
        const newCustomer = await createCustomer(
          data.customer,
          branchId,
          userId
        );
        data.customer.id = newCustomer.id;
      }
    }

    if (data?.appointment?.id) {
      const appointment = await Appointment.findOne({
        where: {
          id: data?.appointment?.id,
        },
        order: [["createdAt", "DESC"]],
      });

      if (appointment.date !== data.appointment.date) {
        let tokenNo = 1;
        await Appointment.destroy({ where: { id: data.appointment.id } });
        const prevAppointment = await Appointment.findOne({
          where: {
            campId: data.medicalCamp.id,
            date: data?.appointment?.date,
          },
          order: [["createdAt", "DESC"]],
        });
        if (prevAppointment) {
          tokenNo = prevAppointment.tokenNo + 1;
        }
        const appointmentData = {
          ...data.appointment,
          date: data.appointment.date,
          customerId: data.customer.id,
          campId: data.medicalCamp.id,
          tokenNo,
          branchId: branchId,
          updatedBy: userId,
        };

        delete appointmentData.id;
        await Appointment.create(appointmentData);
      } else {
        const appointmentData = {
          ...data.appointment,
          customerId: data.customer.id,
          campId: data.medicalCamp.id,
          branchId: branchId,
          updatedBy: userId,
        };
        await Appointment.update(appointmentData, {
          where: { id: data.appointment.id },
        });
      }
    }

    // if (data.medicalCamp && data.medicalCamp.id) {
    //   const campMasterData = {
    //     ...data.medicalCamp,
    //     updatedBy: userId,
    //   };
    //   await CampMaster.update(campMasterData, {
    //     where: { id: data.medicalCamp.id },
    //   });
    // }
  } catch (error) {
    console.log(
      "Error occurs while updating the medical camp appointment by id:",
      error
    );
    throw error;
  }
};

const getAllMedicalCampData = async ({
  page,
  size,
  column,
  order,
  date,
  department,
  type,
  ...filters
}) => {
  try {
    const { limit, offset } = getPagination(page, size);
    const sort = [];
    if (column && order) {
      if (["department"].includes(column)) {
        // sort.push([
        //   { model: DepartmentMaster, as: "department" },
        //   "name",
        //   order,
        // ]);
      } else if (["type"].includes(column)) {
        sort.push([{ model: DepartmentMaster, as: "type" }, "name", order]);
      } else {
        sort.push([column, order]);
      }
    } else {
      sort.push(["date", "DESC"]);
    }

    const filterConditions = getFormedFilters(filters);

    if (date) {
      filterConditions.date = date;
    }

    // if (department) {
    //   filterConditions.department_id = department;
    // }

    if (type) {
      filterConditions.type_id = type;
    }

    const medicalCamps = await CampMaster.findAndCountAll({
      where: filterConditions,
      include: [
        // {
        //   model: DepartmentMaster,
        //   as: "department",
        // },
        {
          model: DepartmentMaster,
          as: "type",
        },
      ],
      attributes: [
        "id",
        "date",
        "location",
        // [sequelize.col("department.name"), "departmentName"],
        [sequelize.col("type.name"), "typeName"],
      ],
      limit,
      offset,
      order: sort,
    });
    return medicalCamps;
  } catch (error) {
    console.log("Error occurs while getting the medical camp:", error);
    throw error;
  }
};

const getMedicalCampById = async (id) => {
  try {
    const medicalCamps = await CampMaster.findOne({ where: { id } });
    return medicalCamps;
  } catch (error) {
    console.log("Error occurs while creating the medical camp:", error);
    throw error;
  }
};

const updateMedicalCampById = async (id, data, userId) => {
  try {
    const medicalCampData = { ...data, updatedBy: userId };
    const medicalCamp = await CampMaster.update(medicalCampData, {
      where: { id: id },
    });
    return medicalCamp;
  } catch (error) {
    console.log("Error occurs while updating the medical camp by id:", error);
    throw error;
  }
};

const getMedicalCampListByDate = async (data) => {
  try {
    const whereCondition = {};

    const { limit, offset } = getPagination(data.page, data.size);
    if (data?.search) {
      whereCondition[Op.and] = [];
      const [day, month, year] = data.search?.split("/");
      if (year) {
        whereCondition[Op.and].push([
          Sequelize.where(
            Sequelize.fn("EXTRACT", Sequelize.literal(`YEAR FROM date`)),
            year
          ),
        ]);
      }
      if (month) {
        whereCondition[Op.and].push([
          Sequelize.where(
            Sequelize.fn("EXTRACT", Sequelize.literal(`MONTH FROM date`)),
            month
          ),
        ]);
      }
      if (day) {
        whereCondition[Op.and].push([
          Sequelize.where(
            Sequelize.fn("EXTRACT", Sequelize.literal(`DAY FROM date`)),
            day
          ),
        ]);
      }
    }

    const medicalCamps = await CampMaster.findAndCountAll({
      where: whereCondition,
      attributes: [
        "id",
        [Sequelize.literal(`TO_CHAR(date, 'DD/MM/YYYY')`), "formattedDate"],
        "location",
        // "department_id",
        "type_id",
      ],
      limit,
      offset,
    });

    return medicalCamps;
  } catch (error) {
    console.log("Error occurs while updating the medical camp by date:", error);
    throw error;
  }
};

module.exports = {
  getAllMedicalCampAppointmentData,
  getMedicalCampAppointmentByCampId,
  createMedicalCampAppointmentMaster,
  updateMedicalAppointmentCampById,
  createCampMaster,
  getMedicalCampListByDate,
  getAllMedicalCampData,
  getMedicalCampById,
  updateMedicalCampById,
};
