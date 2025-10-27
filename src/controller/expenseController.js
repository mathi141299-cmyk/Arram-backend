const { expenseService } = require("../service");

const getAllExpensesList = async (req, res) => {
  try {
    const { order, column, page, size, ...filters } = req.query;
    const expenses = await expenseService.getAllExpenses({
      filters,
      page,
      size,
      column,
      order,
    });
    return res.status(200).send({ data: expenses });
  } catch (error) {
    console.log("Error occurs while getting the expenses:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getExpenseById = async (req, res) => {
  try {
    const { id } = req.params;
    const expense = await expenseService.getExpenseDataById(id);
    return res.status(200).send({ data: expense });
  } catch (error) {
    console.log("Error occurs while getting the expense by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createExpense = async (req, res) => {
  try {
    const data = req.body;

    if (
      !data.sourceId ||
      !data.date ||
      !data.categoryId ||
      !data.modeOfPayment ||
      !data.amount
    ) {
      return res.status(400).send({ msg: "required fields are missing" });
    }
    const expense = await expenseService.createExpense({
      data,
      userProfile: req.userProfile,
    });
    return res.status(200).send({ data: expense });
  } catch (error) {
    console.log("Error occurs while creating the expense:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const updateExpenseById = async (req, res) => {
  try {
    const data = req.body;
    const { id } = req.params;

    const expense = await expenseService.updateExpenseByDonationId(id, {
      data,
      userProfile: req.userProfile,
    });
    return res.status(200).send({ data: expense });
  } catch (error) {
    console.log("Error occurs while updating the expense by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const deleteExpenseById = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await expenseService.deleteExpenseByDonationId(id);
    return res.status(200).send({ data: expense });
  } catch (error) {
    console.log("Error occurs while deleting the expense by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getAllExpensesList,
  getExpenseById,
  createExpense,
  updateExpenseById,
  deleteExpenseById,
};
