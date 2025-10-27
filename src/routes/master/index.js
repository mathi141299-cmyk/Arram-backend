const { Router } = require("express");
const { masterController } = require("../../controller");

const router = Router();

router.get("/area", masterController.getAllMasterArea);
router.post("/city", masterController.createCity);
router.get("/city", masterController.getAllCity);
router.get("/taluk", masterController.getAllTaluk);
router.get("/reason", masterController.getAllReason);
router.get("/consultant", masterController.getAllConsultant);
router.get("/section", masterController.getAllSection);
router.post("/section", masterController.createSection);
router.get("/permission", masterController.getAllPermission);
router.post("/permission", masterController.createPermission);
router.get("/department", masterController.getAllDepartment);
router.get("/permission/:id", masterController.getPermissionDetailById);
router.get("/branch", masterController.getAllBranches);
router.get("/getTotalReport", masterController.getTotalReport);
router.get("/getAllVillages", masterController.getAllVillage);
router.post("/createVillage", masterController.createVillage);
router.get("/getAllSources", masterController.getAllSources);
router.get("/getAllExpensesCategory", masterController.getAllExpensesCategory);

module.exports = router;
