const { Op, Sequelize } = require("sequelize");
const { getFormedFilters, getPagination } = require("../util");

const { Donation, SourceMaster } = require("../config/db")?.models;

const getAllDonations = async ({
  filters,
  date,
  sourceId,
  amount,
  modeOfPayment,
  page,
  size,
  column,
  order,
}) => {
  try {
    const { limit, offset } = getPagination(page, size);
    const sort = [];
    if (column && order) {
      sort.push([column, order]);
    }

    const filterConditions = {};
    if (date) {
      filterConditions.date = date;
    }
    if (sourceId) {
      filterConditions.sourceId = sourceId;
    }
    if (amount) {
      filterConditions[Op.and] = [
        Sequelize.where(Sequelize.cast(Sequelize.col("amount"), "TEXT"), {
          [Op.iLike]: `%${amount}%`,
        }),
      ];
    }
    if (modeOfPayment) {
      filterConditions[Op.and] = [
        Sequelize.where(
          Sequelize.cast(Sequelize.col("mode_of_payment"), "TEXT"),
          {
            [Op.iLike]: `%${modeOfPayment}%`,
          }
        ),
      ];
    }

    const donations = await Donation.findAndCountAll({
      where: filterConditions,
      include: [
        {
          model: SourceMaster,
          as: "source",
        },
      ],
      limit,
      offset,
      order: sort,
    });

    const allDonations = await Donation.findAll({
      where: filterConditions,
      include: [
        {
          model: SourceMaster,
          as: "source",
        },
      ],
      order: sort,
    });

    return { ...donations, count: allDonations?.length };
  } catch (error) {
    console.log("Error occurs while getting the donations:", error);
    throw error;
  }
};

const getDonationDataById = async (id) => {
  try {
    const donations = await Donation.findOne({
      where: { id },
      attributes: {
        exclude: [
          "branch_id",
          "source_id",
          "createdAt",
          "updatedAt",
          "createdBy",
          "updatedBy",
        ],
      },
    });
    return donations;
  } catch (error) {
    console.log("Error occurs while getting the donation by id:", error);
    throw error;
  }
};

const createDonation = async (data) => {
  try {
    const donationData = {
      ...data?.data,
      branchId: data?.userProfile?.branchId,
      createdBy: data?.userProfile?.userId,
    };
    const donation = await Donation.create(donationData);
    return donation;
  } catch (error) {
    console.log("Error occurs while creating the donation:", error);
    throw error;
  }
};

const updateDonationByDonationId = async (id, data) => {
  try {
    const donationData = { ...data.data, updatedBy: data?.userProfile?.userId };
    const donation = await Donation.update(donationData, {
      where: { id },
    });

    return donation;
  } catch (error) {
    console.log(
      "Error occurs while updating the donation by donation id:",
      error
    );
    throw error;
  }
};

const deleteDonationByDonationId = async (id) => {
  try {
    const donation = await Donation.destroy({
      where: { id },
    });

    return donation;
  } catch (error) {
    console.log(
      "Error occurs while deleting the donation by donation id:",
      error
    );
    throw error;
  }
};

module.exports = {
  getAllDonations,
  getDonationDataById,
  createDonation,
  updateDonationByDonationId,
  deleteDonationByDonationId,
};
