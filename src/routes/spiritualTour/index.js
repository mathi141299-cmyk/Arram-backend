const { Router } = require("express");
const { spiritualTourController } = require("../../controller");

const router = Router();

router.get("/", spiritualTourController.getAllSpiritualTours);
router.post("/", spiritualTourController.createSpiritualTour);
router.get(
  "/getSpiritualTourById/:id",
  spiritualTourController.getSpiritualTourById
);
router.put("/:id", spiritualTourController.updateMedicalCampById);
router.delete("/:id", spiritualTourController.deleteSpiritualTourById);
router.delete(
  "/:spiritualTourId/customer/:customerId",
  spiritualTourController.deleteSpiritualPilgrim
);

module.exports = router;
