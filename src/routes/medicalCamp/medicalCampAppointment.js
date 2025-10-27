const { Router } = require("express");
const { medicalCampController } = require("../../controller");

const router = Router();

router.get("/", medicalCampController.getAllMedicalCampAppointment);
router.get("/:id", medicalCampController.getMedicalCampAppointmentById);
router.post("/", medicalCampController.createMedicalAppointmentCamp);
router.put("/:id", medicalCampController.updateMedicalAppointmentCampById);

module.exports = router;
