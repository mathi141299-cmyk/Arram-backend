const { Op, Sequelize } = require("sequelize");
const { getFormedFilters, getPagination } = require("../util");
const moment = require("moment");

const { Adjustment, Branch, Bill } = require("../config/db")?.models;

const getAllAdjustments = async ({
  filters,
  branchId,
  date,
  column,
  order,
  page,
  size,
}) => {
  try {
    const { limit, offset } = getPagination(page, size);
    const sort = [];
    if (column && order) {
      sort.push([column, order]);
    }

    const filterConditions = {};
    if (date) {
      filterConditions.date = date;
    }
    if (branchId) {
      filterConditions.branchId = branchId;
    }

    const adjustments = await Adjustment.findAndCountAll({
      where: filterConditions,
      include: [
        {
          model: Branch,
          as: "branch",
        },
      ],
      limit,
      offset,
      order: sort,
    });
    return adjustments;
  } catch (error) {
    console.log("Error occurs while getting the adjustments:", error);
    throw error;
  }
};

const getAdjustmentDataById = async (id) => {
  try {
    const adjustment = await Adjustment.findOne({
      where: { id },
      attributes: {
        exclude: [
          "branch_id",
          "createdAt",
          "updatedAt",
          "createdBy",
          "updatedBy",
        ],
      },
    });
    return adjustment;
  } catch (error) {
    console.log("Error occurs while getting the expense by id:", error);
    throw error;
  }
};

const getAdjustmentByDateAndBranch = async (date, branchId) => {
  try {
    const adjustment = await Adjustment.findOne({
      where: { date: date, branchId: branchId },
      attributes: {
        exclude: [
          "branch_id",
          "createdAt",
          "updatedAt",
          "createdBy",
          "updatedBy",
        ],
      },
    });
    return adjustment;
  } catch (error) {
    console.log("Error occurs while getting the expense by id:", error);
    throw error;
  }
};

const createAdjustment = async (data) => {
  try {
    const adjustmentData = {
      ...data?.data,
      id: null,
      // branchId: data?.userProfile?.branchId,
      createdBy: data?.userProfile?.userId,
    };
    const adjustment = await Adjustment.create(adjustmentData);
    return adjustment;
  } catch (error) {
    console.log("Error occurs while creating the adjustment:", error);
    throw error;
  }
};

const updateAdjustmentById = async (id, data) => {
  try {
    const adjustmentData = {
      ...data.data,
      updatedBy: data?.userProfile?.userId,
    };
    const adjustment = await Adjustment.update(adjustmentData, {
      where: { id },
    });

    return adjustment;
  } catch (error) {
    console.log(
      "Error occurs while updating the adjustment by adjustment id:",
      error
    );
    throw error;
  }
};

const deleteAdjustmentById = async (id) => {
  try {
    const adjustment = await Adjustment.destroy({
      where: { id },
    });

    return adjustment;
  } catch (error) {
    console.log(
      "Error occurs while deleting the adjustment by adjustment id:",
      error
    );
    throw error;
  }
};

const getBillDetails = async (userId, branchId, date) => {
  try {
    const today = new Date();
    // Set the time to the start of the day (midnight)
    today.setHours(0, 0, 0, 0);
    const selectedDate = moment.utc(date).format("YYYY-MM-DD");

    // if (selectedDate !== undefined && toDate === undefined) {
    //   whereCondition.createdAt = {
    //     [Op.gte]: `${selectedDate} 00:00:00`,
    //   };
    // }

    const whereCondition = {};

    if (branchId) {
      whereCondition.branchId = branchId;
    }

    // Find all bills where created_at equals today and sum all the quantities
    const quantities = await Bill.sum("quantity", {
      where: {
        ...whereCondition,
        // userId: userId,
        createdAt: {
          [Op.between]: [
            `${selectedDate} 00:00:00`,
            `${selectedDate} 23:59:59`,
          ],
        },
      },
    });

    return { quantities: quantities };
  } catch (error) {
    console.log("Error occurs while getting the Bill Details:", error);
    throw error;
  }
};

module.exports = {
  getAllAdjustments,
  getAdjustmentDataById,
  createAdjustment,
  updateAdjustmentById,
  deleteAdjustmentById,
  getBillDetails,
  getAdjustmentByDateAndBranch,
};
