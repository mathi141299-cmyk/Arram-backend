const { Router } = require("express");
const { feedbackController } = require("../../controller");

const router = Router();

router.get("/getAllFeedbacks", feedbackController.getFeedbackList);
router.post("/create", feedbackController.createFeedback);
router.put("/update/:id", feedbackController.updateFeedbackById);
router.get(
  "/getBillFeedbackHistoryById/:id",
  feedbackController.getBillFeedbackHistoryById
);
router.get(
  "/getAppointmentFeedbackHistoryById/:id",
  feedbackController.getAppointmentFeedbackHistoryById
);
router.get(
  "/getMedicalCampFeedbackHistoryById/:id",
  feedbackController.getMedicalCampFeedbackHistoryById
);
router.get(
  "/getSpiritualTourFeedbackHistoryById/:id",
  feedbackController.getSpiritualTourFeedbackHistoryById
);
router.get("/getBillsWithFeedback", feedbackController.getBillsWithFeedback);
router.get(
  "/getAllBillsWithFeedback",
  feedbackController.getAllBillsWithFeedback
);
router.get(
  "/getAppointmentsWithFeedback",
  feedbackController.getAppointmentsWithFeedback
);
router.get(
  "/getAllAppointmentsWithFeedback",
  feedbackController.getAllAppointmentsWithFeedback
);
router.get(
  "/getMedicalCampsWithFeedback",
  feedbackController.getMedicalCampsWithFeedback
);
router.get(
  "/getAllMedicalCampsWithFeedback",
  feedbackController.getAllMedicalCampsWithFeedback
);
router.get(
  "/getSpiritualToursPilgrimsWithFeedback",
  feedbackController.getSpiritualToursPilgrimsWithFeedback
);
router.get(
  "/getAllSpiritualToursPilgrimsWithFeedback",
  feedbackController.getAllSpiritualToursPilgrimsWithFeedback
);

module.exports = router;
