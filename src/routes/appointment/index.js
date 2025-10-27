const { Router } = require("express");
const { appointmentController } = require("../../controller");

const router = Router();

router.post("/", appointmentController.createAppointment);
router.get("/", appointmentController.getAllAppointments);
router.get("/token/:date", appointmentController.getAppointmentTokenNumber);
router.get("/:id", appointmentController.getAppointmentById);
router.put("/:id", appointmentController.updateAppointmentById);
module.exports = router;
