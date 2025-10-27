const { Router } = require("express");
const { eventController } = require("../../controller");

const router = Router();

router.get("/", eventController.getAllEventsList);
router.post("/", eventController.createEvent);
router.get("/:id", eventController.getEventById);
router.put("/:id", eventController.updateEventById);
router.delete("/:id", eventController.deleteEventById);
router.delete(
  "/deleteEventParticipantById/:id",
  eventController.deleteEventParticipantById
);

module.exports = router;
