const { eventService } = require("../../service");

const getAllEventsList = async (req, res) => {
  try {
    const { id, order, column, page, size, ...filters } = req.query;
    const events = await eventService.getAllEventsList({
      id,
      filters,
      page,
      size,
      column,
      order,
    });
    return res.status(200).send({ data: events });
  } catch (error) {
    console.log("Error occurs while getting events:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await eventService.getEventById(id);
    return res.status(200).send({ data: event });
  } catch (error) {
    console.log("Error occurs while getting the event by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createEvent = async (req, res) => {
  try {
    const data = req.body;
    const { userId, branchId } = req.userProfile;

    // if (!data?.date || !data?.name || !data?.location) {
    //   return res.status(400).send({ msg: "required fields are missing" });
    // }
    const event = await eventService.createEvent(data, userId, branchId);
    return res.status(200).send({ data: event });
  } catch (error) {
    console.log("Error occurs while creating the event:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const updateEventById = async (req, res) => {
  try {
    const data = req.body;
    const { id } = req.params;
    const { userId, branchId } = req.userProfile;

    const event = await eventService.updateEventById(
      id,
      data,
      userId,
      branchId
    );
    return res.status(200).send({ data: event });
  } catch (error) {
    console.log("Error occurs while updating the event by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const deleteEventById = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await eventService.deleteEventById(id);
    return res.status(200).send({ data: event });
  } catch (error) {
    console.log("Error occurs while deleting the event by id:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const deleteEventParticipantById = async (req, res) => {
  try {
    const { id } = req.params;
    await eventService.deleteEventParticipantById(id);
    return res.status(200).send({ data: "Delete SuccessFully!" });
  } catch (error) {
    console.log("Error occurs while deleting the event participant:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getAllEventsList,
  getEventById,
  createEvent,
  updateEventById,
  deleteEventById,
  deleteEventParticipantById,
};
