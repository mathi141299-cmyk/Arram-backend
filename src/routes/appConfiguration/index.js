const { Router } = require("express");
const { appConfigurationController } = require("../../controller");

const router = Router();
router.get("/price", appConfigurationController.getPriceConfiguration);

module.exports = router;
