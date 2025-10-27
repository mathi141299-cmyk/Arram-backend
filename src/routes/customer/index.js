const { Router } = require("express");
const { customerController } = require("../../controller");

const router = Router();

router.get("/", customerController.getAllCustomers);
router.get("/search", customerController.getCustomerNameAndMobile);
router.get("/getCustomerById/:id", customerController.getCustomerById);
router.post("/", customerController.createCustomer);
router.put("/:id", customerController.updateCustomerById);
router.delete("/:id", customerController.deleteCustomerById);

module.exports = router;
