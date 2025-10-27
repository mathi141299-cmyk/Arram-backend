const { Op, Sequelize } = require("sequelize");
const { getFormedFilters, getPagination } = require("../../util");

const {
  EventMaster,
  Event,
  EventParticipant,
  Customer,
  Area,
  City,
  Taluk,
  Village,
  Address,
} = require("../../config/db")?.models;
const moment = require("moment");

const { createCustomer, updateCustomerById } = require("./../customerService");

const getAllEventsList = async ({ id, filters, column, order, page, size }) => {
  try {
    const { date, name, location } = filters;
    const { limit, offset } = getPagination(page, size);
    const sort = [];
    if (column && order) {
      sort.push([column, order]);
    }

    sort.push(["date", "DESC"]);

    const filterConditions = {};

    if (date) {
      filterConditions.date = date;
    }
    if (name) {
      filterConditions[Op.and] = [{ name: { [Op.iLike]: `%${name}%` } }];
    }
    if (location) {
      filterConditions.location = { [Op.iLike]: `%${location}%` };
    }

    const events = await Event.findAndCountAll({
      where: { ...filterConditions, eventMasterId: id },
      limit,
      offset,
      order: sort,
    });

    return events;
  } catch (error) {
    console.log("Error occurs while getting events:", error);
    throw error;
  }
};

const getEventById = async (id) => {
  try {
    const event = await Event.findOne({
      where: { id: id },
      include: [
        {
          model: EventParticipant,
          as: "eventParticipants",
          include: [
            {
              model: Customer,
              as: "customer",
              include: [
                {
                  model: Address,
                  as: "address",
                  include: [
                    {
                      model: Village,
                      as: "village",
                      attributes: {
                        exclude: ["createdAt", "updatedAt"],
                      },
                    },
                    {
                      model: Area,
                      as: "area",
                      attributes: {
                        exclude: ["createdAt", "updatedAt"],
                      },
                      include: [
                        {
                          model: Taluk,
                          as: "taluk",
                          attributes: {
                            exclude: ["createdAt", "updatedAt"],
                          },
                        },
                        {
                          model: City,
                          as: "city",
                          attributes: {
                            exclude: ["createdAt", "updatedAt"],
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    });

    const areaName = event?.location;

    village = await Area.findOne({
      where: { name: areaName },
    });

    return {
      ...event.toJSON(),
      village: village ? village.toJSON() : null,
    };

    return event;
  } catch (error) {
    console.log("Error occurs while getting the event by id:", error);
    throw error;
  }
};

const createEvent = async (data, userId, branchId) => {
  try {
    let eventId;
    let customerId;
    const eventData = {
      ...data?.eventData,
      createdBy: userId,
    };

    const isEventExist = await Event.findOne({
      where: {
        ...eventData,
      },
    });

    if (!isEventExist) {
      const event = await Event.create(eventData);
      eventId = event.id;
    } else {
      const error = new Error(
        `An event named "${isEventExist.name}" on "${moment(
          isEventExist.date
        ).format("DD/MM/YYYY")}" at "${isEventExist.location}" already exist`
      );
      error.status = 500;
      throw error;
    }

    const customerData = data?.customerData;

    if (customerData && customerData.length > 0) {
      await Promise.all(
        customerData.map(async (customer) => {
          const existingCustomer = await Customer.findOne({
            where: {
              name: customer?.name,
              mobile: customer?.mobile,
            },
          });

          if (existingCustomer && existingCustomer.id) {
            customer.address.id = existingCustomer.addressId;
            const customerData = { ...customer, id: existingCustomer.id };

            await updateCustomerById(existingCustomer.id, customerData, userId);
            customerId = existingCustomer.id;
          } else {
            delete customer?.id;
            const newCustomer = await createCustomer(
              customer,
              branchId,
              userId
            );
            customerId = newCustomer.id;
          }

          const eventParticipantData = {
            customerId: customerId,
            eventId: eventId,
            email: customer?.email,
            createdBy: userId,
          };

          const eventParticipant = await EventParticipant.create(
            eventParticipantData
          );
        })
      );
    }
  } catch (error) {
    console.log("Error occurs while creating the event:", error);
    throw error;
  }
};

const updateEventById = async (id, data, userId, branchId) => {
  try {
    let eventId;
    let customerId;
    const eventData = {
      ...data?.eventData,
      updatedBy: userId,
    };

    const isEventExist = await Event.findOne({
      where: {
        ...eventData,
      },
    });

    if (!isEventExist || isEventExist?.id === Number(id)) {
      const event = await Event.update(eventData, { where: { id: id } });
    } else {
      const error = new Error(
        `An event named "${isEventExist.name}" on "${moment(
          isEventExist.date
        ).format("DD/MM/YYYY")}" at "${isEventExist.location}" already exist`
      );
      error.status = 500;
      throw error;
    }

    eventId = id;

    const customerData = data?.customerData;

    if (customerData && customerData.length > 0) {
      await Promise.all(
        customerData.map(async (customer) => {
          let eventParticipantId = customer.id;

          const existingCustomer = await Customer.findOne({
            where: {
              name: customer?.name,
              mobile: customer?.mobile,
            },
          });

          if (existingCustomer && existingCustomer.id) {
            customer.address.id = existingCustomer.addressId;
            const customerData = { ...customer, id: existingCustomer.id };
            await updateCustomerById(existingCustomer.id, customerData, userId);
            customerId = existingCustomer.id;
          } else {
            delete customer?.id;
            const newCustomer = await createCustomer(
              customer,
              branchId,
              userId
            );
            customerId = newCustomer.id;
          }

          const eventParticipantData = {
            customerId: customerId,
            eventId: eventId,
            email: customer?.email,
          };

          const isEventParticipantExists = await EventParticipant.findOne({
            where: {
              id: eventParticipantId,
            },
          });

          if (!isEventParticipantExists && customerId && eventId) {
            eventParticipantData.createdBy = userId;
            const eventParticipant = await EventParticipant.create(
              eventParticipantData
            );
          } else {
            eventParticipantData.updatedBy = userId;
            const updateEventParticipant = await EventParticipant.update(
              eventParticipantData,
              {
                where: { id: eventParticipantId },
              }
            );
          }
        })
      );
    }
  } catch (error) {
    console.log("Error occurs while updating the event by id:", error);
    throw error;
  }
};

const deleteEventById = async (id) => {
  try {
    const event = await Event.destroy({
      where: { id },
    });

    return event;
  } catch (error) {
    console.log("Error occurs while deleting the event:", error);
    throw error;
  }
};

const deleteEventParticipantById = async (id) => {
  try {
    const result = await EventParticipant.destroy({
      where: { id: id },
    });
    return result;
  } catch (error) {
    console.log("Error occurs while deleting the event participant:", error);
    throw error;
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
