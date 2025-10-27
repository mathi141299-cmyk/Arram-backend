const { Router } = require("express");
const { medicalCampController } = require("../../controller");
const medicalCampAppointment = require("./medicalCampAppointment");

const router = Router();

router.use("/appointment", medicalCampAppointment);
router.get("/getby-date", medicalCampController.getMedicalCampByDate);
router.get("/", medicalCampController.getAllMedicalCamp);
router.get("/:id", medicalCampController.getMedicalCampById);
router.post("/", medicalCampController.createMedicalCamp);
router.put("/:id", medicalCampController.updateMedicalCampById);

module.exports = router;
