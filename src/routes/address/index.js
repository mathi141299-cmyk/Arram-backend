const { Router } = require("express");
const { addressController } = require("../../controller");

const router = Router();

router.post("/", addressController.createAddress);
router.post("/branch", addressController.createBranch);
router.post("/area", addressController.createArea);

module.exports = router;
