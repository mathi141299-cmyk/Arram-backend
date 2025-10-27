const { Router } = require("express");
const { profitAndLossController } = require("../../controller");

const router = Router();

router.get("/", profitAndLossController.getProfitAndLossSummary);

module.exports = router;
