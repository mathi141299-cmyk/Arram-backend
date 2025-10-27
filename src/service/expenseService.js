const { Op, Sequelize } = require("sequelize");
const { getFormedFilters, getPagination } = require("../util");

const { Expense, SourceMaster, ExpensesCategoryMaster } =
  require("../config/db")?.models;

const getAllExpenses = async ({ filters, column, order, page, size }) => {
  try {
    const { amount, date, sourceId, categoryId, modeOfPayment } = filters;
    const { limit, offset } = getPagination(page, size);
    const sort = [];
    if (column && order) {
      sort.push([column, order]);
    }

    const filterConditions = {};

    if (date) {
      filterConditions.date = date;
    }
    if (sourceId) {
      filterConditions.sourceId = sourceId;
    }
    if (categoryId) {
      filterConditions.categoryId = categoryId;
    }
    if (amount) {
      filterConditions[Op.and] = [
        Sequelize.where(Sequelize.cast(Sequelize.col("amount"), "TEXT"), {
          [Op.iLike]: `%${amount}%`,
        }),
      ];
    }
    if (modeOfPayment) {
      filterConditions[Op.and] = [
        Sequelize.where(
          Sequelize.cast(Sequelize.col("mode_of_payment"), "TEXT"),
          {
            [Op.iLike]: `%${modeOfPayment}%`,
          }
        ),
      ];
    }

    const expenses = await Expense.findAndCountAll({
      where: filterConditions,
      include: [
        {
          model: SourceMaster,
          as: "source",
        },
        {
          model: ExpensesCategoryMaster,
          as: "category",
        },
      ],
      limit,
      offset,
      order: sort,
    });

    const allExpenses = await Expense.findAll({
      where: filterConditions,
      include: [
        {
          model: SourceMaster,
          as: "source",
        },
        {
          model: ExpensesCategoryMaster,
          as: "category",
        },
      ],
      order: sort,
    });

    return { ...expenses, count: allExpenses?.length };
  } catch (error) {
    console.log("Error occurs while getting the expenses:", error);
    throw error;
  }
};

const getExpenseDataById = async (id) => {
  try {
    const expense = await Expense.findOne({
      where: { id },
      attributes: {
        exclude: [
          "branch_id",
          "source_id",
          "category_id",
          "createdAt",
          "updatedAt",
          "createdBy",
          "updatedBy",
        ],
      },
    });
    return expense;
  } catch (error) {
    console.log("Error occurs while getting the expense by id:", error);
    throw error;
  }
};

const createExpense = async (data) => {
  try {
    const expenseData = {
      ...data?.data,
      branchId: data?.userProfile?.branchId,
      createdBy: data?.userProfile?.userId,
    };
    const expense = await Expense.create(expenseData);
    return expense;
  } catch (error) {
    console.log("Error occurs while creating the expense:", error);
    throw error;
  }
};

const updateExpenseByDonationId = async (id, data) => {
  try {
    const expenseData = { ...data.data, updatedBy: data?.userProfile?.userId };
    const expense = await Expense.update(expenseData, {
      where: { id },
    });

    return expense;
  } catch (error) {
    console.log(
      "Error occurs while updating the expense by expense id:",
      error
    );
    throw error;
  }
};

const deleteExpenseByDonationId = async (id) => {
  try {
    const expense = await Expense.destroy({
      where: { id },
    });

    return expense;
  } catch (error) {
    console.log(
      "Error occurs while deleting the expense by expense id:",
      error
    );
    throw error;
  }
};

module.exports = {
  getAllExpenses,
  getExpenseDataById,
  createExpense,
  updateExpenseByDonationId,
  deleteExpenseByDonationId,
};
