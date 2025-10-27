const { Router } = require("express");
const { neetStudentController } = require("../../controller");

const router = Router();

router.get("/", neetStudentController.getAllNeetStudentsList);
router.post("/", neetStudentController.createNeetStudent);
router.get("/:id", neetStudentController.getNeetStudentById);
router.put("/:id", neetStudentController.updateNeetStudentById);
router.delete("/:id", neetStudentController.deleteNeetStudentById);

module.exports = router;
