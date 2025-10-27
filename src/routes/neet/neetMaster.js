const { Router } = require("express");
const { neetMasterController } = require("../../controller");

const router = Router();

router.get("/", neetMasterController.getAllNeetMasterList);
router.post("/", neetMasterController.createNeetMaster);
router.get("/:id", neetMasterController.getNeetMasterById);
router.put("/:id", neetMasterController.updateNeetMasterById);
router.delete("/:id", neetMasterController.deleteNeetMasterById);

module.exports = router;
