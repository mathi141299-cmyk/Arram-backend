const {
  Area,
  Consultant,
  Reason,
  Section,
  Permission,
  City,
  Taluk,
  DepartmentMaster,
  Branch,
  Bill,
  Appointment,
  CampMaster,
  SpiritualTour,
  Village,
  TourPilgrim,
  Feedback,
  Customer,
  Address,
  UnAccountedData,
  Adjustment,
} = require("../config/db")?.models;
const { Op } = require("sequelize");
const moment = require("moment");
const { getPagination, getFormedFilters } = require("../util");
const sequelize = require("../config/db");

const getFeedbackList = async () => {
  try {
    return await Feedback.findAll();
  } catch (error) {
    console.log("Error occurs while getting feedback list:", error);
    throw error;
  }
};

const getBillFeedbackHistoryById = async (id) => {
  try {
    return await Feedback.findAll({
      where: { module: "Restaurant", customerId: id },
      include: [
        {
          model: Bill,
          as: "bill",
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  } catch (error) {
    console.log(
      "Error occurs while getting bill Feedback History by id:",
      error
    );
    throw error;
  }
};

const getAppointmentFeedbackHistoryById = async (id) => {
  try {
    return await Feedback.findAll({
      where: { module: "Clinic", customerId: id },
      include: [
        {
          model: Appointment,
          as: "appointment",
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  } catch (error) {
    console.log(
      "Error occurs while getting appointment Feedback History by id:",
      error
    );
    throw error;
  }
};

const getMedicalCampFeedbackHistoryById = async (id) => {
  try {
    return await Feedback.findAll({
      where: { module: "Medical Camp", customerId: id },
      include: [
        {
          model: Appointment,
          as: "appointment",
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  } catch (error) {
    console.log(
      "Error occurs while getting medical camp Feedback History by id:",
      error
    );
    throw error;
  }
};

const getSpiritualTourFeedbackHistoryById = async (id) => {
  try {
    return await Feedback.findAll({
      where: { module: "Spiritual Tour", customerId: id },
      include: [
        {
          model: TourPilgrim,
          as: "tourPilgrim",
          include: [{ model: SpiritualTour, as: "spiritualTour" }],
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  } catch (error) {
    console.log(
      "Error occurs while getting spiritual tour Feedback History by id:",
      error
    );
    throw error;
  }
};

const createFeedback = async (data, userId) => {
  try {
    const feedbackData = { ...data, createdBy: userId, updatedBy: userId };
    const feedback = await Feedback.create(feedbackData);
    return feedback;
  } catch (error) {
    console.log("Error occurs while creating the feedback:", error);
    throw error;
  }
};

const updateFeedbackById = async (id, data, userId) => {
  try {
    const user = await Feedback.update(
      { ...data, updatedBy: userId },
      { where: { id } }
    );
    return user;
  } catch (error) {
    console.log("Error occurs while updating the feedback:", error);
    throw error;
  }
};

const getBillsWithFeedback = async ({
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

    const customerFilters = getFormedFilters({
      name: filters.name,
      mobile: filters.mobile,
    });

    const addressFilter = address
      ? { address: { [Op.iLike]: `%${address}%` } }
      : {};

    let appointmentSort = [];

    // if (["reason", "status", "tokenNo", "quantity", "price"].includes(column)) {
    //   appointmentSort.push([column, order]);
    // }
    // if (["date"].includes(column)) {
    //   appointmentSort.push(["createdAt", order]);
    // }
    // if (["name", "mobile", "gender", "age"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     column,
    //     order,
    //   ]);
    // }
    // if (["address"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     { model: Address, as: "address" },
    //     column,
    //     order,
    //   ]);
    // }
    // if (["area"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     { model: Address, as: "address" },
    //     { model: Area, as: "area" },
    //     "name",
    //     order,
    //   ]);
    // }
    // if (["branch"].includes(column)) {
    //   appointmentSort.push([{ model: Branch, as: "branch" }, "name", order]);
    // }

    // appointmentSort.push([
    //   { model: Customer, as: "customer" },
    //   { model: Feedback, as: "feedbackDetail" },
    //   "createdAt",
    //   "ASC",
    // ]);

    // appointmentSort.push(["createdAt", "DESC"]);

    if (filters.gender) {
      customerFilters.gender = filters.gender;
    }

    column
      ? appointmentSort
      : appointmentSort.push(["createdAt", "DESC"], ["tokenNo", "DESC"]);

    const whereCondition = {};
    const dateWhereCondition = {};

    if (branchIdToFind !== "10000") {
      whereCondition.branchId = branchIdToFind;
    }

    if (!module) {
      whereCondition.userId = userId;
    }

    const selectedFromDate = moment.utc(fromDate).format("YYYY-MM-DD");
    const selectedToDate = moment.utc(toDate).format("YYYY-MM-DD");

    if (fromDate !== undefined && toDate === undefined) {
      whereCondition.createdAt = {
        [Op.gte]: `${selectedFromDate} 00:00:00`,
      };
      dateWhereCondition.date = {
        [Op.gte]: selectedFromDate,
      };
    }

    if (toDate !== undefined && fromDate === undefined) {
      if (!whereCondition.createdAt) {
        whereCondition.createdAt = {};
      }
      if (!dateWhereCondition.date) {
        dateWhereCondition.date = {};
      }
      whereCondition.createdAt[Op.lte] = `${selectedToDate} 23:59:59`;
      dateWhereCondition.date[Op.lte] = selectedToDate;
    }

    if (toDate !== undefined && fromDate !== undefined) {
      if (!whereCondition.createdAt) {
        whereCondition.createdAt = {};
      }
      if (!dateWhereCondition.date) {
        dateWhereCondition.date = {};
      }
      whereCondition.createdAt[Op.between] = [
        `${selectedFromDate} 00:00:00`,
        `${selectedToDate} 23:59:59`,
      ];
      dateWhereCondition.date[Op.between] = [selectedFromDate, selectedToDate];
    }

    if (
      toDate !== undefined &&
      fromDate !== undefined &&
      selectedFromDate === selectedToDate
    ) {
      if (!dateWhereCondition.date) {
        dateWhereCondition.date = {};
      }
      dateWhereCondition.date = selectedFromDate;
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
      Object.keys(addressFilter).length > 0;

    // if (customerFilters || addressFilter || areaWhereCondition || whereCondition) {
    //   appointmentSort = [];
    // }

    const bills = await Bill.findAndCountAll({
      where: whereCondition,
      include: [
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          required: isRequired,
          // duplicating: false,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: { module: "Restaurant" },
              required: isRequired,
              // duplicating: false,
              // order: ["createdAt", "ASC"],
            },
            {
              model: Address,
              as: "address",
              where: addressFilter,
              required: isRequired,
              // duplicating: false,
              include: [
                {
                  model: Area,
                  as: "area",
                  where: areaWhereCondition,
                  // where: { id: "47" },
                  required: isRequired,
                  // attributes: {
                  //   exclude: ["createdAt", "updatedAt"],
                  // },
                  // duplicating: false,
                },
                {
                  model: City,
                  as: "city",
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                  // duplicating: false,
                },
              ],
            },
          ],
        },
        {
          model: Branch,
          as: "branch",
        },
      ],
      limit,
      offset,
      order: appointmentSort,
    });

    const transformedBills = bills?.rows?.map((items) => {
      const item = items.toJSON();

      let feedbackId = null;
      let phoneStatus = null;
      let feedback = null;
      let remarks = null;

      let feedbackValue = item?.customer?.feedbackDetail?.map(
        (feedbackItem) => {
          if (feedbackItem?.recordId === item?.id) {
            feedbackId = feedbackItem?.id;
            phoneStatus = feedbackItem?.phoneStatus;
            feedback = feedbackItem?.feedback;
            remarks = feedbackItem?.remarks;
          }
        }
      );

      return {
        id: item?.id,
        branch: item?.branch?.name ? item?.branch?.name : null,
        date: moment(item?.createdAt).format("YYYY-MM-DD"),
        customer: item?.customer?.name ? item?.customer?.name : null,
        customerId: item?.customer?.id,
        mobile: item?.customer?.mobile ? item?.customer?.mobile : null,
        panchayat: item?.customer?.address?.area?.name
          ? item?.customer?.address?.area?.name
          : null,
        quantity: item?.quantity ? item?.quantity : null,
        price: item?.price ? item?.price : null,
        tokenNo: item?.tokenNo ? item?.tokenNo : null,
        phoneStatus: phoneStatus,
        feedback: feedback,
        remarks: remarks,
        feedbackId: feedbackId,
        isRemarksTooltipOpen: false,
        feedbackDetails: item?.customer?.feedbackDetail,
      };
    });

    const today = new Date();
    // Set the time to the start of the day (midnight)
    today.setHours(0, 0, 0, 0);

    // Find all bills where created_at equals today and sum all the quantities
    const todayQuantities = await Bill.sum("quantity", {
      where: {
        ...whereCondition,
        createdAt: {
          [Op.gte]: today, // Greater than or equal to today's date
          [Op.lt]: new Date(today.getTime() + 86400000), // Less than tomorrow's date
        },
      },
    });

    const allBills = await Bill.findAll({
      where: whereCondition,
      include: [
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          required: isRequired,
          // duplicating: false,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: { module: "Restaurant" },
              required: isRequired,
              // duplicating: false,
              // order: ["createdAt", "ASC"],
            },
            {
              model: Address,
              as: "address",
              where: addressFilter,
              required: isRequired,
              // duplicating: false,
              include: [
                {
                  model: Area,
                  as: "area",
                  where: areaWhereCondition,
                  // where: { id: "47" },
                  required: isRequired,
                  // attributes: {
                  //   exclude: ["createdAt", "updatedAt"],
                  // },
                  // duplicating: false,
                },
                {
                  model: City,
                  as: "city",
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                  // duplicating: false,
                },
              ],
            },
          ],
        },
        {
          model: Branch,
          as: "branch",
        },
      ],
      order: appointmentSort,
    });

    const transformedAllBills = allBills?.map((item) => {
      // const item = items.toJSON();
      return {
        Quantity: item?.quantity ? item?.quantity : null,
        Price: item?.price ? item?.price : null,
      };
    });

    const totalQuantityAndPrice = transformedAllBills.reduce(
      (acc, obj) => {
        acc.totalQuantity += obj.Quantity;
        acc.totalPrice += obj.Price * obj.Quantity;
        return acc;
      },
      { totalQuantity: 0, totalPrice: 0 }
    );

    const branchIdWhereCondition = {};

    if (branchIdToFind !== "10000") {
      branchIdWhereCondition.branchId = branchIdToFind;
    }

    const totalBillAdjustment = await Adjustment.sum("quantity", {
      where: {
        ...branchIdWhereCondition,
        ...dateWhereCondition,
      },
    });

    const totalBillsUnAccounted = await UnAccountedData.sum("count", {
      where: { ...branchIdWhereCondition, module: "Restaurant" },
    });

    const selectedDate = moment(today).format("YYYY-MM-DD");

    const todayBillAdjustment = await Adjustment.sum("quantity", {
      where: {
        branchId: branchIdToFind,
        date: selectedDate,
      },
      raw: true,
    });

    // const consolidatedTotalBills =
    //   totalQuantityAndPrice.totalQuantity +
    //   totalBillsUnAccounted -
    //   totalBillAdjustment;

    const consolidatedTotalBills =
      todayQuantities - todayBillAdjustment + totalBillsUnAccounted;

    return {
      ...bills,
      todayQuantities: todayQuantities, //feedback bills total footer
      totalQuantity: consolidatedTotalBills, //feedback bills total footer
      totalPrice: consolidatedTotalBills * 20,
      transformedBills: transformedBills,
      count: allBills?.length,
    };
  } catch (error) {
    console.log("Error occurs while getting bills with feedback:", error);
    throw error;
  }
};

const getAllBillsWithFeedback = async ({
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

    const customerFilters = getFormedFilters({
      name: filters.name,
      mobile: filters.mobile,
    });

    const addressFilter = address
      ? { address: { [Op.iLike]: `%${address}%` } }
      : {};

    let appointmentSort = [];

    // if (["reason", "status", "tokenNo", "quantity", "price"].includes(column)) {
    //   appointmentSort.push([column, order]);
    // }
    // if (["date"].includes(column)) {
    //   appointmentSort.push(["createdAt", order]);
    // }
    // if (["name", "mobile", "gender", "age"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     column,
    //     order,
    //   ]);
    // }
    // if (["address"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     { model: Address, as: "address" },
    //     column,
    //     order,
    //   ]);
    // }
    // if (["area"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     { model: Address, as: "address" },
    //     { model: Area, as: "area" },
    //     "name",
    //     order,
    //   ]);
    // }
    // if (["branch"].includes(column)) {
    //   appointmentSort.push([{ model: Branch, as: "branch" }, "name", order]);
    // }

    // appointmentSort.push(["createdAt", "DESC"]);

    // appointmentSort.push([
    //   { model: Customer, as: "customer" },
    //   { model: Feedback, as: "feedbackDetail" },
    //   "createdAt",
    //   "ASC",
    // ]);

    if (filters.gender) {
      customerFilters.gender = filters.gender;
    }

    column
      ? appointmentSort
      : appointmentSort.push(["createdAt", "DESC"], ["tokenNo", "DESC"]);

    const whereCondition = {};

    if (branchIdToFind !== "10000") {
      whereCondition.branchId = branchIdToFind;
    }

    if (!module) {
      whereCondition.userId = userId;
    }

    const selectedFromDate = moment.utc(fromDate).format("YYYY-MM-DD");
    const selectedToDate = moment.utc(toDate).format("YYYY-MM-DD");

    if (fromDate !== undefined && toDate === undefined) {
      whereCondition.createdAt = {
        [Op.gte]: `${selectedFromDate} 00:00:00`,
      };
    }

    if (toDate !== undefined && fromDate === undefined) {
      if (!whereCondition.createdAt) {
        whereCondition.createdAt = {};
      }
      whereCondition.createdAt[Op.lte] = `${selectedToDate} 23:59:59`;
    }

    if (toDate !== undefined && fromDate !== undefined) {
      if (!whereCondition.createdAt) {
        whereCondition.createdAt = {};
      }

      whereCondition.createdAt[Op.between] = [
        `${selectedFromDate} 00:00:00`,
        `${selectedToDate} 23:59:59`,
      ];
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
      Object.keys(addressFilter).length > 0;

    const allBills = await Bill.findAndCountAll({
      where: whereCondition,
      include: [
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          required: isRequired,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: { module: "Restaurant" },
              // order: ["createdAt", "ASC"],
              required: false,
            },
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
          model: Branch,
          as: "branch",
        },
      ],
      order: appointmentSort,
    });

    const transformedAllBills = allBills?.rows?.map((items) => {
      const item = items.toJSON();

      let feedbackId = null;
      let phoneStatus = null;
      let feedback = null;
      let remarks = null;

      let feedbackValue = item?.customer?.feedbackDetail?.map(
        (feedbackItem) => {
          if (feedbackItem?.recordId === item?.id) {
            feedbackId = feedbackItem?.id;
            phoneStatus = feedbackItem?.phoneStatus;
            feedback = feedbackItem?.feedback;
            remarks = feedbackItem?.remarks;
          }
        }
      );

      return {
        Branch: item?.branch?.name ? item?.branch?.name : null,
        Date: moment(item?.createdAt).format("DD-MM-YYYY"),
        Customer: item?.customer?.name ? item?.customer?.name : null,
        Mobile: item?.customer?.mobile ? item?.customer?.mobile : null,
        Panchayat: item?.customer?.address?.area?.name
          ? item?.customer?.address?.area?.name
          : null,
        Quantity: item?.quantity ? item?.quantity : null,
        Price: item?.price ? item?.price : null,
        "Token No": item?.tokenNo ? item?.tokenNo : null,
        "Phone Status": phoneStatus,
        Feedback: feedback,
        Remarks: remarks,
      };
    });

    return {
      transformedAllBills: transformedAllBills,
    };
  } catch (error) {
    console.log("Error occurs while getting all bills with feedback:", error);
    throw error;
  }
};

const getAppointmentsWithFeedback = async ({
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

    // if (["status", "date", "tokenNo"].includes(column)) {
    //   appointmentSort.push([column, order]);
    // }

    // if (["reason"].includes(column)) {
    //   appointmentSort.push([{ model: Reason, as: "reason" }, "name", order]);
    // }

    // if (["doctor"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Consultant, as: "consultant" },
    //     "name",
    //     order,
    //   ]);
    // }

    // if (["name", "mobile", "gender", "age"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     column,
    //     order,
    //   ]);
    // }

    // if (["address"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     { model: Address, as: "address" },
    //     column,
    //     order,
    //   ]);
    // }

    // if (["area"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     { model: Address, as: "address" },
    //     { model: Area, as: "area" },
    //     "name",
    //     order,
    //   ]);
    // }

    // if (["branch"].includes(column)) {
    //   appointmentSort.push([{ model: Branch, as: "branch" }, "name", order]);
    // }

    // appointmentSort.push([
    //   { model: Customer, as: "customer" },
    //   { model: Feedback, as: "feedbackDetail" },
    //   "createdAt",
    //   "ASC",
    // ]);

    // column
    //   ? appointmentSort
    //   : appointmentSort.push(["date", "DESC"], ["tokenNo", "DESC"]);

    appointmentSort.push(["date", "DESC"], ["tokenNo", "DESC"]);

    if (filters.gender) {
      customerFilters.gender = filters.gender;
    }

    if (filters.date) {
      appointmentFilters.date = filters.date;
    }

    const whereCondition = {};

    if (branchIdToFind !== "10000") {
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
      Object.keys(addressFilter).length > 0;

    const appointments = await Appointment.findAndCountAll({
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
              model: Feedback,
              as: "feedbackDetail",
              where: { module: "Clinic" },
              required: false,
            },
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

    const appointmentsWithFeedback = appointments?.rows?.map((items) => {
      const item = items.toJSON();

      let feedbackId = null;
      let phoneStatus = null;
      let feedback = null;
      let remarks = null;

      let feedbackValue = item?.customer?.feedbackDetail?.map(
        (feedbackItem) => {
          if (feedbackItem?.recordId === item?.id) {
            feedbackId = feedbackItem?.id;
            phoneStatus = feedbackItem?.phoneStatus;
            feedback = feedbackItem?.feedback;
            remarks = feedbackItem?.remarks;
          }
        }
      );

      return {
        id: item?.id,
        customerId: item?.customer?.id,
        branch: item?.branch?.name,
        date: moment(item?.date).format("DD-MM-YYYY"),
        patient: item?.customer?.name,
        mobile: item?.customer?.mobile,
        panchayat: item?.customer?.address?.area?.name,
        reason: item?.reason?.name,
        doctor: item?.consultant?.name,
        tokenNo: item?.tokenNo,
        phoneStatus: phoneStatus,
        feedback: feedback,
        remarks: remarks,
        feedbackId: feedbackId,
        isRemarksTooltipOpen: false,
        feedbackDetails: item?.customer?.feedbackDetail,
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
              model: Feedback,
              as: "feedbackDetail",
              where: { module: "Clinic" },
              required: false,
            },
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
      ...appointments,
      appointmentsWithFeedback: appointmentsWithFeedback,
      count: allAppointments?.length,
    };
  } catch (error) {
    console.log(
      "Error occurs while getting appointments with feedback:",
      error
    );
    throw error;
  }
};

const getAllAppointmentsWithFeedback = async ({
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

    // if (["status", "date", "tokenNo"].includes(column)) {
    //   appointmentSort.push([column, order]);
    // }

    // if (["reason"].includes(column)) {
    //   appointmentSort.push([{ model: Reason, as: "reason" }, "name", order]);
    // }

    // if (["doctor"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Consultant, as: "consultant" },
    //     "name",
    //     order,
    //   ]);
    // }

    // if (["name", "mobile", "gender", "age"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     column,
    //     order,
    //   ]);
    // }

    // if (["address"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     { model: Address, as: "address" },
    //     column,
    //     order,
    //   ]);
    // }

    // if (["area"].includes(column)) {
    //   appointmentSort.push([
    //     { model: Customer, as: "customer" },
    //     { model: Address, as: "address" },
    //     { model: Area, as: "area" },
    //     "name",
    //     order,
    //   ]);
    // }

    // if (["branch"].includes(column)) {
    //   appointmentSort.push([{ model: Branch, as: "branch" }, "name", order]);
    // }
    appointmentSort.push(["date", "DESC"], ["tokenNo", "DESC"]);

    // appointmentSort.push([
    //   { model: Customer, as: "customer" },
    //   { model: Feedback, as: "feedbackDetail" },
    //   "createdAt",
    //   "ASC",
    // ]);

    if (filters.gender) {
      customerFilters.gender = filters.gender;
    }

    if (filters.date) {
      appointmentFilters.date = filters.date;
    }

    const whereCondition = {};

    if (branchIdToFind !== "10000") {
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
      Object.keys(addressFilter).length > 0;

    const allAppointments = await Appointment.findAndCountAll({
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
              model: Feedback,
              as: "feedbackDetail",
              where: { module: "Restaurant" },
              required: false,
            },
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

    const allAppointmentsWithFeedback = allAppointments.rows.map((items) => {
      const item = items.toJSON();

      let feedbackId = null;
      let phoneStatus = null;
      let feedback = null;
      let remarks = null;

      let feedbackValue = item?.customer?.feedbackDetail?.map(
        (feedbackItem) => {
          if (feedbackItem?.recordId === item?.id) {
            feedbackId = feedbackItem?.id;
            phoneStatus = feedbackItem?.phoneStatus;
            feedback = feedbackItem?.feedback;
            remarks = feedbackItem?.remarks;
          }
        }
      );
      return {
        Branch: item?.branch?.name,
        Date: moment(item?.date).format("DD-MM-YYYY"),
        Patient: item?.customer?.name,
        Mobile: item?.customer?.mobile,
        Panchayat: item?.customer?.address?.area?.name,
        Reason: item?.reason?.name,
        Doctor: item?.consultant?.name,
        "Token No": item?.tokenNo,
        "Phone Status": phoneStatus,
        Feedback: feedback,
        Remarks: remarks,
      };
    });

    return {
      ...allAppointments,
      allAppointmentsWithFeedback: allAppointmentsWithFeedback,
    };
  } catch (error) {
    console.log(
      "Error occurs while getting all appointments with feedback:",
      error
    );
    throw error;
  }
};

const getMedicalCampsWithFeedback = async ({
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
  location,
}) => {
  try {
    const { limit, offset } = getPagination(page, size);
    const customerFilters = getFormedFilters({
      name: filters.name,
      mobile: filters.mobile,
    });

    const departmentFilters = getFormedFilters({
      name: filters.type,
    });

    let medicalCampSort = [];

    // if (["typeID", "type"].includes(column)) {
    //   medicalCampSort.push([
    //     { model: CampMaster, as: "camp" },
    //     { model: DepartmentMaster, as: "type" },
    //     "isType",
    //     order,
    //   ]);
    // }

    // if (["department"].includes(column)) {
    //   medicalCampSort.push([
    //     { model: CampMaster, as: "camp" },
    //     { model: DepartmentMaster, as: "department" },
    //     "name",
    //     order,
    //   ]);
    // }

    // if (["location", "campLocation"].includes(column)) {
    //   medicalCampSort.push([
    //     { model: CampMaster, as: "camp" },
    //     "location",
    //     order,
    //   ]);
    // }

    // if (["name", "mobile", "aadhaarNo"].includes(column)) {
    //   medicalCampSort.push([
    //     { model: Customer, as: "customer" },
    //     column,
    //     order,
    //   ]);
    // }

    // if (["area", "branch"].includes(column)) {
    //   medicalCampSort.push([
    //     { model: Customer, as: "customer" },
    //     { model: Address, as: "address" },
    //     { model: Area, as: "area" },
    //     "name",
    //     order,
    //   ]);
    // }

    // if (["reason"].includes(column)) {
    //   medicalCampSort.push([{ model: Reason, as: "reason" }, "name", order]);
    // }

    // if (["date", "tokenNo"].includes(column)) {
    //   medicalCampSort.push([column, order]);
    // }

    // medicalCampSort.push([
    //   { model: Customer, as: "customer" },
    //   { model: Feedback, as: "feedbackDetail" },
    //   "createdAt",
    //   "ASC",
    // ]);

    column ? medicalCampSort : medicalCampSort.push(["createdAt", "DESC"]);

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

    const campWhereCondition = {};

    if (location) {
      campWhereCondition.location = location;
    }

    const isRequired =
      Object.keys(areaWhereCondition).length > 0 ||
      Object.keys(customerFilters).length > 0 ||
      Object.keys(campWhereCondition).length > 0 ||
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
          model: CampMaster,
          as: "camp",
          where: campWhereCondition,
          required: isRequired,
          include: [
            {
              model: DepartmentMaster,
              as: "type",
              where: departmentFilters,
              required: isRequired,
            },
          ],
        },
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          required: isRequired,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: { module: "Medical Camp" },
              required: false,
            },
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
          model: Reason,
          as: "reason",
        },
        {
          model: Branch,
          as: "branch",
        },
        {
          model: DepartmentMaster,
          as: "department",
        },
      ],
      limit,
      offset,
      order: medicalCampSort,
    });

    const medicalCampsWithFeedback = medicalCamps.rows.map((items) => {
      const item = items.toJSON();

      let feedbackId = null;
      let phoneStatus = null;
      let feedback = null;
      let remarks = null;

      let feedbackValue = item?.customer?.feedbackDetail?.map(
        (feedbackItem) => {
          if (feedbackItem?.recordId === item?.id) {
            feedbackId = feedbackItem?.id;
            phoneStatus = feedbackItem?.phoneStatus;
            feedback = feedbackItem?.feedback;
            remarks = feedbackItem?.remarks;
          }
        }
      );

      return {
        id: item?.id,
        customerId: item?.customer?.id,
        type: item?.camp?.type?.name,
        department: item?.department?.name,
        location: item?.camp?.location,
        name: item?.customer?.name,
        mobile: item?.customer?.mobile,
        area: item?.customer?.address?.area?.name,
        reason: item?.reason?.name,
        date: moment(item?.date).format("DD-MM-YYYY"),
        phoneStatus: phoneStatus,
        feedback: feedback,
        remarks: remarks,
        feedbackId: feedbackId,
        isRemarksTooltipOpen: false,
        feedbackDetails: item?.customer?.feedbackDetail,
      };
    });

    const allMedicalCamps = await Appointment.findAll({
      where: {
        [Op.not]: {
          campId: null,
        },
        ...whereCondition,
      },
      include: [
        {
          model: CampMaster,
          as: "camp",
          where: campWhereCondition,
          required: isRequired,
          include: [
            {
              model: DepartmentMaster,
              as: "type",
              where: departmentFilters,
              required: isRequired,
            },
          ],
        },
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          required: isRequired,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: { module: "Medical Camp" },
              required: false,
            },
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
          model: Reason,
          as: "reason",
        },
        {
          model: Branch,
          as: "branch",
        },
        {
          model: DepartmentMaster,
          as: "department",
        },
      ],
      order: medicalCampSort,
    });

    return {
      ...medicalCamps,
      medicalCampsWithFeedback: medicalCampsWithFeedback,
      count: allMedicalCamps?.length,
    };
  } catch (error) {
    console.log("Error occurs while getting all the camps:", error);
    throw error;
  }
};

const getAllMedicalCampsWithFeedback = async ({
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
  location,
}) => {
  try {
    const { limit, offset } = getPagination(page, size);
    const customerFilters = getFormedFilters({
      name: filters.name,
      mobile: filters.mobile,
    });

    const departmentFilters = getFormedFilters({
      name: filters.type,
    });

    let medicalCampSort = [];

    // if (["typeID", "type"].includes(column)) {
    //   medicalCampSort.push([
    //     { model: CampMaster, as: "camp" },
    //     { model: DepartmentMaster, as: "type" },
    //     "isType",
    //     order,
    //   ]);
    // }

    // if (["department"].includes(column)) {
    //   medicalCampSort.push([
    //     { model: CampMaster, as: "camp" },
    //     { model: DepartmentMaster, as: "department" },
    //     "name",
    //     order,
    //   ]);
    // }

    // if (["location", "campLocation"].includes(column)) {
    //   medicalCampSort.push([
    //     { model: CampMaster, as: "camp" },
    //     "location",
    //     order,
    //   ]);
    // }

    // if (["name", "mobile", "aadhaarNo"].includes(column)) {
    //   medicalCampSort.push([
    //     { model: Customer, as: "customer" },
    //     column,
    //     order,
    //   ]);
    // }

    // if (["area", "branch"].includes(column)) {
    //   medicalCampSort.push([
    //     { model: Customer, as: "customer" },
    //     { model: Address, as: "address" },
    //     { model: Area, as: "area" },
    //     "name",
    //     order,
    //   ]);
    // }

    // if (["reason"].includes(column)) {
    //   medicalCampSort.push([{ model: Reason, as: "reason" }, "name", order]);
    // }

    // if (["date", "tokenNo"].includes(column)) {
    //   medicalCampSort.push([column, order]);
    // }

    // medicalCampSort.push([
    //   { model: Customer, as: "customer" },
    //   { model: Feedback, as: "feedbackDetail" },
    //   "createdAt",
    //   "ASC",
    // ]);

    column ? medicalCampSort : medicalCampSort.push(["createdAt", "DESC"]);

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

    const campWhereCondition = {};

    if (location) {
      campWhereCondition.location = location;
    }

    const isRequired =
      Object.keys(areaWhereCondition).length > 0 ||
      Object.keys(customerFilters).length > 0 ||
      Object.keys(campWhereCondition).length > 0 ||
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
          model: CampMaster,
          as: "camp",
          where: campWhereCondition,
          required: isRequired,
          include: [
            {
              model: DepartmentMaster,
              as: "type",
              where: departmentFilters,
              required: isRequired,
            },
          ],
        },
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          required: isRequired,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: { module: "Medical Camp" },
              required: false,
            },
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
          model: Reason,
          as: "reason",
        },
        {
          model: Branch,
          as: "branch",
        },
        {
          model: DepartmentMaster,
          as: "department",
        },
      ],
      order: medicalCampSort,
    });

    const allMedicalCampsWithFeedback = medicalCamps.rows.map((items) => {
      const item = items.toJSON();

      let feedbackId = null;
      let phoneStatus = null;
      let feedback = null;
      let remarks = null;

      let feedbackValue = item?.customer?.feedbackDetail?.map(
        (feedbackItem) => {
          if (feedbackItem?.recordId === item?.id) {
            feedbackId = feedbackItem?.id;
            phoneStatus = feedbackItem?.phoneStatus;
            feedback = feedbackItem?.feedback;
            remarks = feedbackItem?.remarks;
          }
        }
      );

      return {
        Type: item?.camp?.type?.name,
        Department: item?.department?.name,
        Location: item?.camp?.location,
        Name: item?.customer?.name,
        Mobile: item?.customer?.mobile,
        Area: item?.customer?.address?.area?.name,
        Reason: item?.reason?.name,
        Date: moment(item?.date).format("DD-MM-YYYY"),
        "Phone Status": phoneStatus,
        Feedback: feedback,
        Remarks: remarks,
      };
    });

    return {
      ...medicalCamps,
      allMedicalCampsWithFeedback: allMedicalCampsWithFeedback,
    };
  } catch (error) {
    console.log(
      "Error occurs while getting spiritual tours with feedback:",
      error
    );
    throw error;
  }
};

const getSpiritualToursPilgrimsWithFeedback = async ({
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
  destination,
}) => {
  try {
    const { limit, offset } = getPagination(page, size);

    const spiritualSort = [];

    if (
      ["date", "location", "organizerName", "contactNumber"].includes(column)
    ) {
      spiritualSort.push([
        { model: SpiritualTour, as: "spiritualTour" },
        // { model: TourPilgrim, as: "spiritualTour" },
        column,
        order,
      ]);
    }

    if (["name", "mobile"].includes(column)) {
      spiritualSort.push([{ model: Customer, as: "customer" }, column, order]);
    }

    if (["area"].includes(column)) {
      spiritualSort.push([
        { model: Customer, as: "customer" },
        { model: Address, as: "address" },
        { model: Area, as: "area" },
        "name",
        order,
      ]);
    }

    if (["branch"].includes(column)) {
      spiritualSort.push([{ model: Branch, as: "branch" }, "name", order]);
    }

    // spiritualSort.push([
    //   { model: Customer, as: "customer" },
    //   { model: Feedback, as: "feedbackDetail" },
    //   "createdAt",
    //   "ASC",
    // ]);

    column ? spiritualSort : spiritualSort.push(["createdAt", "DESC"]);

    const tourPilgrimWhereCondition = {};

    const spiritualTourWhereCondition = {};

    if (!module) {
      spiritualTourWhereCondition.userId = userId;
    }

    const selectedFromDate = moment.utc(fromDate).format("YYYY-MM-DD");
    const selectedToDate = moment.utc(toDate).format("YYYY-MM-DD");

    if (fromDate !== undefined && toDate === undefined) {
      spiritualTourWhereCondition.date = {
        [Op.gte]: selectedFromDate,
      };
    }

    if (toDate !== undefined && fromDate === undefined) {
      if (!spiritualTourWhereCondition.date) {
        spiritualTourWhereCondition.date = {};
      }
      spiritualTourWhereCondition.date[Op.lte] = selectedToDate;
    }

    if (
      toDate !== undefined &&
      fromDate !== undefined &&
      selectedFromDate !== selectedToDate
    ) {
      if (!spiritualTourWhereCondition.date) {
        spiritualTourWhereCondition.date = {};
      }

      spiritualTourWhereCondition.date[Op.between] = [
        selectedFromDate,
        selectedToDate,
      ];
    }

    if (
      toDate !== undefined &&
      fromDate !== undefined &&
      selectedFromDate === selectedToDate
    ) {
      if (!spiritualTourWhereCondition.date) {
        spiritualTourWhereCondition.date = {};
      }
      spiritualTourWhereCondition.date = selectedFromDate;
    }

    if (destination) {
      spiritualTourWhereCondition.location = { [Op.iLike]: `%${destination}%` };
    }

    const areaWhereCondition = {};

    if (panchayatId) {
      areaWhereCondition.id = panchayatId;
    }

    const isRequired =
      Object.keys(spiritualTourWhereCondition).length > 0 ||
      Object.keys(areaWhereCondition).length > 0;

    const spiritualToursPilgrims = await TourPilgrim.findAndCountAll({
      where: {
        ...tourPilgrimWhereCondition,
      },
      include: [
        {
          model: Customer,
          as: "customer",
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          required: isRequired,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                [Op.and]: [
                  { module: "Spiritual Tour" },
                  { customerId: { [Op.col]: "TourPilgrim.customer_id" } },
                  { recordId: { [Op.col]: "TourPilgrim.id" } },
                ],
              },
              required: false,
              order: [["createdAt", "DESC"]],
              // limit: 1,
            },
            {
              model: Address,
              as: "address",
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
          model: SpiritualTour,
          as: "spiritualTour",
          where: spiritualTourWhereCondition,
          required: isRequired,
        },
      ],
      // attributes: { exclude: ["updatedAt"] },
      // order: spiritualSort,
      limit,
      offset,
    });

    const spiritualToursPilgrimsWithFeedback =
      spiritualToursPilgrims?.rows?.map((items) => {
        const item = items?.toJSON();

        // let feedbackId = null;
        // let phoneStatus = null;
        // let feedback = null;
        // let remarks = null;

        // let feedbackValue = item?.customer?.feedbackDetail?.map(
        //   (feedbackItem) => {
        //     if (feedbackItem?.recordId === item?.id) {
        //       feedbackId = feedbackItem?.id;
        //       phoneStatus = feedbackItem?.phoneStatus;
        //       feedback = feedbackItem?.feedback;
        //       remarks = feedbackItem?.remarks;
        //     }
        //   }
        // );

        return {
          id: item?.id,
          customerId: item?.customer?.id,
          date: moment(item?.spiritualTour?.date).format("DD-MM-YYYY"),
          location: item?.spiritualTour?.location,
          organizerName: item?.spiritualTour?.organizerName,
          organizerContactNumber: item?.spiritualTour?.contactNumber,
          pilgrim: item?.customer?.name,
          mobile: item?.customer?.mobile,
          panchayat: item?.customer?.address?.area?.name,
          phoneStatus: item?.customer?.feedbackDetail[0]?.phoneStatus || null,
          feedback: item?.customer?.feedbackDetail[0]?.feedback || null,
          remarks: item?.customer?.feedbackDetail[0]?.remarks || null,
          feedbackId: item?.customer?.feedbackDetail[0]?.id || null,
          isRemarksTooltipOpen: false,
          feedbackDetails: item?.customer?.feedbackDetail,
        };
      });

    const allSpiritualToursPilgrims = await TourPilgrim.findAll({
      where: {
        ...tourPilgrimWhereCondition,
      },
      include: [
        {
          model: Customer,
          as: "customer",
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          required: isRequired,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                [Op.and]: [
                  { module: "Spiritual Tour" },
                  { customerId: { [Op.col]: "TourPilgrim.customer_id" } },
                  { recordId: { [Op.col]: "TourPilgrim.id" } },
                ],
              },
              required: false,
              order: [["createdAt", "DESC"]],
              // limit: 1,
            },
            {
              model: Address,
              as: "address",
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
          model: SpiritualTour,
          as: "spiritualTour",
          where: spiritualTourWhereCondition,
          required: isRequired,
        },
      ],
    });

    return {
      ...spiritualToursPilgrims,
      spiritualToursPilgrimsWithFeedback: spiritualToursPilgrimsWithFeedback,
      count: allSpiritualToursPilgrims?.length,
    };
  } catch (error) {
    console.log(
      "Error occurs while getting spiritual tours with feedback:",
      error
    );
    throw error;
  }
};

const getAllSpiritualToursPilgrimsWithFeedback = async ({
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
  destination,
}) => {
  try {
    const { limit, offset } = getPagination(page, size);
    const spiritualSort = [];
    // if (
    //   ["date", "location", "organizerName", "contactNumber"].includes(column)
    // ) {
    //   spiritualSort.push([
    //     { model: SpiritualTour, as: "spiritualTour" },
    //     column,
    //     order,
    //   ]);
    // }
    // if (["name", "mobile"].includes(column)) {
    //   spiritualSort.push([{ model: Customer, as: "customer" }, column, order]);
    // }
    // if (["area"].includes(column)) {
    //   spiritualSort.push([
    //     { model: Customer, as: "customer" },
    //     { model: Address, as: "address" },
    //     { model: Area, as: "area" },
    //     "name",
    //     order,
    //   ]);
    // }
    // if (["branch"].includes(column)) {
    //   spiritualSort.push([{ model: Branch, as: "branch" }, "name", order]);
    // }

    // spiritualSort.push([
    //   { model: Customer, as: "customer" },
    //   { model: Feedback, as: "feedbackDetail" },
    //   "createdAt",
    //   "ASC",
    // ]);

    // column ? spiritualSort : spiritualSort.push(["createdAt", "DESC"]);

    const tourPilgrimWhereCondition = {};
    const spiritualTourWhereCondition = {};
    if (!module) {
      spiritualTourWhereCondition.userId = userId;
    }
    const selectedFromDate = moment.utc(fromDate).format("YYYY-MM-DD");
    const selectedToDate = moment.utc(toDate).format("YYYY-MM-DD");
    if (fromDate !== undefined && toDate === undefined) {
      spiritualTourWhereCondition.date = {
        [Op.gte]: selectedFromDate,
      };
    }
    if (toDate !== undefined && fromDate === undefined) {
      if (!spiritualTourWhereCondition.date) {
        spiritualTourWhereCondition.date = {};
      }
      spiritualTourWhereCondition.date[Op.lte] = selectedToDate;
    }
    if (
      toDate !== undefined &&
      fromDate !== undefined &&
      selectedFromDate !== selectedToDate
    ) {
      if (!spiritualTourWhereCondition.date) {
        spiritualTourWhereCondition.date = {};
      }
      spiritualTourWhereCondition.date[Op.between] = [
        selectedFromDate,
        selectedToDate,
      ];
    }
    if (
      toDate !== undefined &&
      fromDate !== undefined &&
      selectedFromDate === selectedToDate
    ) {
      if (!spiritualTourWhereCondition.date) {
        spiritualTourWhereCondition.date = {};
      }
      spiritualTourWhereCondition.date = selectedFromDate;
    }

    if (destination) {
      spiritualTourWhereCondition.location = { [Op.iLike]: `%${destination}%` };
    }

    const areaWhereCondition = {};

    if (panchayatId) {
      areaWhereCondition.id = panchayatId;
    }

    const isRequired =
      Object.keys(spiritualTourWhereCondition).length > 0 ||
      Object.keys(areaWhereCondition).length > 0;

    const spiritualToursPilgrims = await TourPilgrim.findAndCountAll({
      where: {
        ...tourPilgrimWhereCondition,
      },
      include: [
        {
          model: Customer,
          as: "customer",
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          required: isRequired,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: { module: "Spiritual Tour" },
              required: false,
            },
            {
              model: Address,
              as: "address",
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
          model: SpiritualTour,
          as: "spiritualTour",
          where: spiritualTourWhereCondition,
          required: isRequired,
        },
      ],
      attributes: { exclude: ["updatedAt"] },
      // order: spiritualSort,
    });

    const allSpiritualToursPilgrimsWithFeedback =
      spiritualToursPilgrims.rows.map((items) => {
        const item = items.toJSON();
        let feedbackId = null;
        let phoneStatus = null;
        let feedback = null;
        let remarks = null;
        let feedbackValue = item?.customer?.feedbackDetail?.map(
          (feedbackItem) => {
            if (feedbackItem?.recordId === item?.id) {
              feedbackId = feedbackItem?.id;
              phoneStatus = feedbackItem?.phoneStatus;
              feedback = feedbackItem?.feedback;
              remarks = feedbackItem?.remarks;
            }
          }
        );
        return {
          id: item?.id,
          Date: moment(item?.spiritualTour?.date).format("DD-MM-YYYY"),
          Location: item?.spiritualTour?.location,
          "Organizer Name": item?.spiritualTour?.organizerName,
          "Organizer Contact Number": item?.spiritualTour?.contactNumber,
          Pilgrim: item?.customer?.name,
          Mobile: item?.customer?.mobile,
          Panchayat: item?.customer?.address?.area?.name,
          phoneStatus: phoneStatus,
          "Phone Status": phoneStatus,
          Feedback: feedback,
          Remarks: remarks,
        };
      });
    return {
      ...spiritualToursPilgrims,
      allSpiritualToursPilgrimsWithFeedback:
        allSpiritualToursPilgrimsWithFeedback,
    };
  } catch (error) {
    console.log("Error occurs while creating the pilgrim:", error);
    throw error;
  }
};

module.exports = {
  getFeedbackList,
  createFeedback,
  updateFeedbackById,
  getBillFeedbackHistoryById,
  getAppointmentFeedbackHistoryById,
  getMedicalCampFeedbackHistoryById,
  getSpiritualTourFeedbackHistoryById,
  getBillsWithFeedback,
  getAllBillsWithFeedback,
  getAppointmentsWithFeedback,
  getAllAppointmentsWithFeedback,
  getMedicalCampsWithFeedback,
  getAllMedicalCampsWithFeedback,
  getSpiritualToursPilgrimsWithFeedback,
  getAllSpiritualToursPilgrimsWithFeedback,
};
