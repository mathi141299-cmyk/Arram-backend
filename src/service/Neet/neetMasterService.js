const { Op, Sequelize } = require("sequelize");
const { getFormedFilters, getPagination } = require("../../util");
const moment = require("moment");

const { NeetMaster } = require("../../config/db")?.models;

const getAllNeetMasterList = async ({
  filters,
  column,
  order,
  page,
  size,
  search,
}) => {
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
    if (name || search) {
      filterConditions[Op.and] = [
        { name: { [Op.iLike]: `%${name ? name : search}%` } },
      ];
    }
    if (location) {
      filterConditions.location = { [Op.iLike]: `%${location}%` };
    }

    const neetMaster = await NeetMaster.findAndCountAll({
      where: filterConditions,
      limit,
      offset,
      order: sort,
    });
    return neetMaster;
  } catch (error) {
    console.log("Error occurs while getting the neet master:", error);
    throw error;
  }
};

const getNeetMasterById = async (id) => {
  try {
    const neetMaster = await NeetMaster.findOne({
      where: { id },
      attributes: {
        exclude: [
          "branch_id",
          "source_id",
          "category_id",
          "createdAt",
          "updatedAt",
          "createdBy",
          "updatedBy",
        ],
      },
    });
    return neetMaster;
  } catch (error) {
    console.log("Error occurs while getting the neet master by id:", error);
    throw error;
  }
};

const createNeetMaster = async (data) => {
  try {
    const neetMasterData = {
      ...data?.data,
      createdBy: data?.userProfile?.userId,
      // updatedBy: data?.userProfile?.userId,
    };

    const isNeetMasterExist = await NeetMaster.findOne({
      where: {
        date: neetMasterData.date,
        name: neetMasterData.name,
        location: neetMasterData.location,
      },
    });

    if (!isNeetMasterExist) {
      const neetMaster = await NeetMaster.create(neetMasterData);
      return neetMaster;
    } else {
      const error = new Error(
        `A neet schedule named "${neetMasterData?.name}" on "${moment(
          neetMasterData?.date
        ).format("DD/MM/YYYY")}" at "${neetMasterData?.location}" already exist`
      );
      error.status = 500;
      throw error;
    }
  } catch (error) {
    console.log("Error occurs while creating the neet master:", error);
    throw error;
  }
};

const updateNeetMasterById = async (id, data) => {
  try {
    const neetMasterData = {
      ...data.data,
      updatedBy: data?.userProfile?.userId,
    };
    const neetMaster = await NeetMaster.update(neetMasterData, {
      where: { id },
    });

    return neetMaster;
  } catch (error) {
    console.log("Error occurs while updating the neet master by id:", error);
    throw error;
  }
};

const deleteNeetMasterById = async (id) => {
  try {
    const neetMaster = await NeetMaster.destroy({
      where: { id },
    });

    return neetMaster;
  } catch (error) {
    console.log("Error occurs while deleting the neet master:", error);
    throw error;
  }
};

module.exports = {
  getAllNeetMasterList,
  getNeetMasterById,
  createNeetMaster,
  updateNeetMasterById,
  deleteNeetMasterById,
};
