const { Router } = require("express");
const { donationController } = require("../../controller");

const router = Router();

router.get("/", donationController.getAllDonationsList);
router.get("/:id", donationController.getDonationById);
router.post("/", donationController.createDonation);
router.put("/:id", donationController.updateDonationById);
router.delete("/:id", donationController.deleteDonationById);

module.exports = router;
