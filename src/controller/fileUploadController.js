const { fileUploadService } = require("../service");

const uploadAppointmentFile = async (req, res) => {
  try {
    await fileUploadService.updateAppointmentDetailsByFile();
    return res.status(200).send({ data: "File uploaded successfully!" });
  } catch (error) {
    console.log("Error occurs while uploading the appointment file:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const uploadBillFile = async (req, res) => {
  try {
    await fileUploadService.updateBillDetailsByFile();
    return res.status(200).send({ data: "File uploaded successfully!" });
  } catch (error) {
    console.log("Error occurs while uploading the bill file:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const uploadMedicalCampFile = async (req, res) => {
  try {
    await fileUploadService.updateMedicalCampDetailsByFile();
    return res.status(200).send({ data: "File uploaded successfully!" });
  } catch (error) {
    console.log("Error occurs while uploading the medical camp file:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const uploadSpiritualTourFile = async (req, res) => {
  try {
    await fileUploadService.updateSpiritualTOurDetailsByFile();
    return res.status(200).send({ data: "File uploaded successfully!" });
  } catch (error) {
    console.log("Error occurs while uploading the spiritual tour file:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const uploadNeetDetailsByFile = async (req, res) => {
  try {
    await fileUploadService.uploadNeetDetailsByFile();
    return res.status(200).send({ data: "File uploaded successfully!" });
  } catch (error) {
    console.log("Error occurs while uploading the Neet file:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const uploadWomenWelfareDetailsByFile = async (req, res) => {
  try {
    await fileUploadService.uploadWomenWelfareDetailsByFile();
    return res.status(200).send({ data: "File uploaded successfully!" });
  } catch (error) {
    console.log("Error occurs while uploading the Women Welfare file:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const uploadFarmersTrainingDetailsByFile = async (req, res) => {
  try {
    await fileUploadService.uploadFarmersTrainingDetailsByFile();
    return res.status(200).send({ data: "File uploaded successfully!" });
  } catch (error) {
    console.log(
      "Error occurs while uploading the Farmers training file:",
      error
    );
    return res.status(500).send({ message: error?.message || "" });
  }
};



module.exports = {
  uploadAppointmentFile,
  uploadBillFile,
  uploadMedicalCampFile,
  uploadSpiritualTourFile,
  uploadNeetDetailsByFile,
  uploadWomenWelfareDetailsByFile,
  uploadFarmersTrainingDetailsByFile,
};
