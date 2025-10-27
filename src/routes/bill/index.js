const { Router } = require("express");
const { billController } = require("../../controller");

const router = Router();

router.post("/", billController.createBill);
router.get("/", billController.getAllBills);
router.get("/getBillById/:id", billController.getBillById);
router.put("/updateBillById/:id", billController.updateBillById);

module.exports = router;


