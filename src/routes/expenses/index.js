const { Router } = require("express");
const { expenseController } = require("../../controller");

const router = Router();

router.get("/", expenseController.getAllExpensesList);
router.get("/:id", expenseController.getExpenseById);
router.post("/", expenseController.createExpense);
router.put("/:id", expenseController.updateExpenseById);
router.delete("/:id", expenseController.deleteExpenseById);

module.exports = router;
