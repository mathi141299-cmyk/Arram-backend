const { Router } = require("express");
const { adjustmentController } = require("../../controller");

const router = Router();

router.get("/getBillDetails", adjustmentController.getBillDetails);
router.get(
  "/getAdjustmentByDateAndBranch",
  adjustmentController.getAdjustmentByDateAndBranch
);
router.get("/", adjustmentController.getAllAdjustmentsList);
router.get("/:id", adjustmentController.getAdjustmentById);
router.post("/", adjustmentController.createAdjustment);
router.put("/:id", adjustmentController.updateAdjustmentById);
router.delete("/:id", adjustmentController.deleteAdjustmentById);

module.exports = router;
