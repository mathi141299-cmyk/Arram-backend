const { Router } = require("express");
const { authController } = require("../../controller");

const router = Router();

router.post("/login", authController.login);
router.get("/refresh-token", authController.refreshToken);

module.exports = router;
