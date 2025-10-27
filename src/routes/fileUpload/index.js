const { Router } = require("express");
const { fileUploadController } = require("../../controller");

const router = Router();

router.post("/appointment", fileUploadController.uploadAppointmentFile);
router.post("/bill", fileUploadController.uploadBillFile);
router.post("/medical-camp", fileUploadController.uploadMedicalCampFile);
router.post("/spiritual-tour", fileUploadController.uploadSpiritualTourFile);
router.post("/neet", fileUploadController.uploadNeetDetailsByFile);
router.post(
  "/women-welfare",
  fileUploadController.uploadWomenWelfareDetailsByFile
);
router.post(
  "/farmers-training",
  fileUploadController.uploadFarmersTrainingDetailsByFile
);

module.exports = router;
