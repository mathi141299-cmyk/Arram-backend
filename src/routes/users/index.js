const { Router } = require("express");
const { userController } = require("../../controller");

const router = Router();

router.get("/", userController.getAllUsers);
router.get("/details", userController.getUserDetails);
router.get("/:id", userController.getUserById);
router.post("/", userController.createUser);
router.put("/:id", userController.updateUserById);
router.delete("/:id", userController.deleteUserById);

module.exports = router;
