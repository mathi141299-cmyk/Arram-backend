const {
  Area,
  Consultant,
  Reason,
  Section,
  Permission,
  City,
  Taluk,
  DepartmentMaster,
  Branch,
  Bill,
  Appointment,
  CampMaster,
  SpiritualTour,
  Village,
  TourPilgrim,
  Feedback,
  Customer,
  Adjustment,
  UnAccountedData,
  SourceMaster,
  ExpensesCategoryMaster,
  Expense,
  Donation,
} = require("../config/db")?.models;
const { Op } = require("sequelize");
const { getPagination } = require("../util");
const moment = require("moment");

const getAllMasterAreaList = async () => {
  try {
    return await Area.findAll({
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
    });
  } catch (error) {
    console.log("Error while getting all customers:", error);
    throw error;
  }
};

const getAllDepartmentList = async () => {
  try {
    return await DepartmentMaster.findAll({
      attributes: {
        exclude: ["createdAt", "updatedAt"],
      },
    });
  } catch (error) {
    console.log("Error while getting all customers:", error);
    throw error;
  }
};

const getAllTaluk = async () => {
  try {
    return await Taluk.findAll();
  } catch (error) {
    console.log("Error occurs while creating the taluk:", error);
    throw error;
  }
};

const getAllCity = async () => {
  try {
    return await City.findAll();
  } catch (error) {
    console.log("Error occurs while creating the city:", error);
    throw error;
  }
};

const createCity = async (data, userId) => {
  try {
    const cityData = { ...data, createdBy: userId, updatedBy: userId };
    const area = await City.create(cityData);
    return area;
  } catch (error) {
    console.log("Error occurs while creating the city:", error);
    throw error;
  }
};

const getAllReasonList = async () => {
  try {
    return await Reason.findAll({
      attributes: {
        exclude: ["createdAt", "updatedAt"],
      },
    });
  } catch (error) {
    console.log("Error while getting all customers:", error);
    throw error;
  }
};

const getAllConsultantList = async () => {
  try {
    return await Consultant.findAll({
      attributes: {
        exclude: ["createdAt", "updatedAt"],
      },
    });
  } catch (error) {
    console.log("Error while getting all customers:", error);
    throw error;
  }
};

const getAllSectionList = async () => {
  try {
    return await Section.findAll({
      attributes: {
        exclude: ["createdAt", "updatedAt"],
      },
    });
  } catch (error) {
    console.log("Error while getting all customers:", error);
    throw error;
  }
};

const createSection = async (data) => {
  try {
    const sectionData = { ...data };
    const section = await Section.create(sectionData);
    return section;
  } catch (error) {
    console.log("Error occurs while creating the area:", error);
    throw error;
  }
};

const getAllPermissionList = async () => {
  try {
    return await Permission.findAll({
      attributes: {
        exclude: ["createdAt", "updatedAt"],
      },
    });
  } catch (error) {
    console.log("Error while getting all customers:", error);
    throw error;
  }
};

const createPermission = async (data) => {
  try {
    const permissionData = { ...data };
    const permission = await Permission.create(permissionData);
    return permission;
  } catch (error) {
    console.log("Error occurs while creating the area:", error);
    throw error;
  }
};

const getPermissionDetailById = async (id) => {
  try {
    return await Permission.findAll({
      where: { userId: id },
      include: {
        model: Section,
        as: "section",
      },
    });
  } catch (error) {
    console.log("Error while getting all customers:", error);
    throw error;
  }
};

const getAllBranches = async () => {
  try {
    return await Branch.findAll();
  } catch (error) {
    console.log("Error occurs while creating the taluk:", error);
    throw error;
  }
};

const getTotalReport = async () => {
  try {
    // const totalBillsKodumudi = await Bill.sum("quantity", {
    //   where: { branchId: 1 },
    // });//today

    const totalBillsAdjustmentKodumudi = await Adjustment.sum("quantity", {
      where: { branchId: 1 },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selectedDate = moment(today).format("YYYY-MM-DD");

    let isUnAccountedUpdatedToday = await UnAccountedData.findOne({
      where: {
        branchId: 1,
        module: "Restaurant",
        updatedAt: {
          [Op.gte]: today, // Check if updatedAt is greater than or equal to today
        },
      },
    });

    // total bills Kodumudi

    const todayBillsKodumudi = await Bill.sum("quantity", {
      where: {
        branchId: 1,
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const todayBillsAdjustmentKodumudi = await Adjustment.sum("quantity", {
      where: { branchId: 1, date: selectedDate },
    });

    const consolidatedTodayBillKodumudi =
      todayBillsKodumudi - todayBillsAdjustmentKodumudi;

    const totalBillsUnAccountedKodumudi = await UnAccountedData.sum("count", {
      where: { branchId: 1, module: "Restaurant" },
    });

    // const consolidatedTotalBillKodumudi =
    //   totalBillsKodumudi +
    //   totalBillsUnAccountedKodumudi -
    //   totalBillsAdjustmentKodumudi;

    let consolidatedTotalBillKodumudi;

    if (isUnAccountedUpdatedToday) {
      consolidatedTotalBillKodumudi = totalBillsUnAccountedKodumudi;
    } else {
      consolidatedTotalBillKodumudi =
        totalBillsUnAccountedKodumudi + consolidatedTodayBillKodumudi;
    }

    // const totalBillsGanapathipalayam = await Bill.sum("quantity", {
    //   where: { branchId: 2 },
    // });

    const totalBillsAdjustmentGanapathipalayam = await Adjustment.sum(
      "quantity",
      {
        where: { branchId: 2 },
      }
    );

    // total bills Ganapathipalayam

    const todayBillsGanapathipalayam = await Bill.sum("quantity", {
      where: {
        branchId: 2,
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const todayBillsAdjustmentGanapathipalayam = await Adjustment.sum(
      "quantity",
      {
        where: { branchId: 2, date: selectedDate },
      }
    );

    const consolidatedTodayBillGanapathipalayam =
      todayBillsGanapathipalayam - todayBillsAdjustmentGanapathipalayam;

    const totalBillsUnAccountedGanapathipalayam = await UnAccountedData.sum(
      "count",
      {
        where: { branchId: 2, module: "Restaurant" },
      }
    );

    // const consolidatedTotalBillGanapathipalayam =
    //   totalBillsGanapathipalayam +
    //   totalBillsUnAccountedGanapathipalayam -
    //   totalBillsAdjustmentGanapathipalayam;

    let consolidatedTotalBillGanapathipalayam;

    if (isUnAccountedUpdatedToday) {
      consolidatedTotalBillGanapathipalayam =
        totalBillsUnAccountedGanapathipalayam;
    } else {
      consolidatedTotalBillGanapathipalayam =
        totalBillsUnAccountedGanapathipalayam +
        consolidatedTodayBillGanapathipalayam;
    }

    // total appointments Modakurichi

    // const totalAppointmentsModakurichi = await Appointment.count({
    //   where: { branchId: 3, campId: null },
    // });

    const todayAppointmentsModakurichi = await Appointment.count({
      where: {
        branchId: 3,
        campId: null,
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const totalAppointmentsUnAccountedModakurichi = await UnAccountedData.sum(
      "count",
      {
        where: { branchId: 3, module: "Clinic" },
      }
    );

    // const consolidatedTotalAppointmentsModakurichi =
    //   totalAppointmentsModakurichi + totalAppointmentsUnAccountedModakurichi;

    let consolidatedTotalAppointmentsModakurichi;

    if (isUnAccountedUpdatedToday) {
      consolidatedTotalAppointmentsModakurichi =
        totalAppointmentsUnAccountedModakurichi;
    } else {
      consolidatedTotalAppointmentsModakurichi =
        totalAppointmentsUnAccountedModakurichi + todayAppointmentsModakurichi;
    }

    // total appointments Sivagiri

    // const totalAppointmentsSivagiri = await Appointment.count({
    //   where: { branchId: 4, campId: null },
    // });

    const todayAppointmentsSivagiri = await Appointment.count({
      where: {
        branchId: 4,
        campId: null,
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const totalAppointmentsUnAccountedSivagiri = await UnAccountedData.sum(
      "count",
      {
        where: { branchId: 4, module: "Clinic" },
      }
    );

    // const consolidatedTotalAppointmentsSivagiri =
    //   totalAppointmentsSivagiri + totalAppointmentsUnAccountedSivagiri;

    let consolidatedTotalAppointmentsSivagiri;

    if (isUnAccountedUpdatedToday) {
      consolidatedTotalAppointmentsSivagiri =
        totalAppointmentsUnAccountedSivagiri;
    } else {
      consolidatedTotalAppointmentsSivagiri =
        totalAppointmentsUnAccountedSivagiri + todayAppointmentsSivagiri;
    }

    // total medical camp

    const totalMedicalCampsList = await CampMaster.count();
    const totalSpiritualToursList = await SpiritualTour.count();

    // today count

    // const today = new Date();
    // today.setHours(0, 0, 0, 0);

    // const selectedDate = moment(today).format("YYYY-MM-DD");

    // const todayBillsKodumudi = await Bill.sum("quantity", {
    //   where: {
    //     branchId: 1,
    //     createdAt: {
    //       [Op.gte]: today,
    //       [Op.lt]: new Date(today.getTime() + 86400000),
    //     },
    //   },
    // });

    // const todayBillsAdjustmentKodumudi = await Adjustment.sum("quantity", {
    //   where: { branchId: 1, date: selectedDate },
    // });

    // const consolidatedTodayBillKodumudi =
    //   todayBillsKodumudi - todayBillsAdjustmentKodumudi;

    // const todayBillsGanapathipalayam = await Bill.sum("quantity", {
    //   where: {
    //     branchId: 2,
    //     createdAt: {
    //       [Op.gte]: today,
    //       [Op.lt]: new Date(today.getTime() + 86400000),
    //     },
    //   },
    // });

    // const todayBillsAdjustmentGanapathipalayam = await Adjustment.sum(
    //   "quantity",
    //   {
    //     where: { branchId: 2, date: selectedDate },
    //   }
    // );

    // const consolidatedTodayBillGanapathipalayam =
    //   todayBillsGanapathipalayam - todayBillsAdjustmentGanapathipalayam;

    // const todayAppointmentsModakurichi = await Appointment.count({
    //   where: {
    //     branchId: 3,
    //     campId: null,
    //     createdAt: {
    //       [Op.gte]: today,
    //       [Op.lt]: new Date(today.getTime() + 86400000),
    //     },
    //   },
    // });

    // const todayAppointmentsSivagiri = await Appointment.count({
    //   where: {
    //     branchId: 4,
    //     campId: null,
    //     createdAt: {
    //       [Op.gte]: today,
    //       [Op.lt]: new Date(today.getTime() + 86400000),
    //     },
    //   },
    // });

    const todayMedicalCamps = await CampMaster.count({
      where: {
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const todaySpiritualTours = await SpiritualTour.count({
      where: {
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const totalSpiritualToursBeneficiaries = await TourPilgrim.count();
    const totalMedicalCampBeneficiaries = await Appointment.count({
      where: {
        [Op.not]: {
          campId: null,
        },
      },
    });

    // feedback

    const totalBillsFeedbackKodumudi = await Bill.findAll({
      where: { branchId: 1 },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Restaurant",
                [Op.and]: [
                  { customerId: { [Op.col]: "Bill.customer_id" } },
                  { recordId: { [Op.col]: "Bill.id" } },
                ],
              },
              required: true,
            },
          ],
        },
      ],
    });

    const todayBillsFeedbackKodumudi = await Bill.findAll({
      where: { branchId: 1 },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Restaurant",
                [Op.and]: [
                  {
                    date: {
                      [Op.gte]: today,
                      [Op.lt]: new Date(today.getTime() + 86400000),
                    },
                  },
                  { customerId: { [Op.col]: "Bill.customer_id" } },
                  { recordId: { [Op.col]: "Bill.id" } },
                ],
              },
              required: true,
              distinct: true,
              col: "record_id",
            },
          ],
        },
      ],
    });

    const totalBillsFeedbackGanapathipalayam = await Bill.findAll({
      where: { branchId: 2 },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Restaurant",
                [Op.and]: [
                  { customerId: { [Op.col]: "Bill.customer_id" } },
                  { recordId: { [Op.col]: "Bill.id" } },
                ],
              },
              required: true,
            },
          ],
        },
      ],
      // raw: true,
    });

    const todayBillsFeedbackGanapathipalayam = await Bill.findAll({
      where: { branchId: 2 },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Restaurant",
                [Op.and]: [
                  {
                    date: {
                      [Op.gte]: today,
                      [Op.lt]: new Date(today.getTime() + 86400000),
                    },
                  },
                  { customerId: { [Op.col]: "Bill.customer_id" } },
                  { recordId: { [Op.col]: "Bill.id" } },
                ],
              },
              required: true,
              distinct: true,
              col: "record_id",
            },
          ],
        },
      ],
    });

    const totalAppointmentsFeedbackModakurichi = await Appointment.findAll({
      where: { branchId: 3, campId: null },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Clinic",
                [Op.and]: [
                  { customerId: { [Op.col]: "Appointment.customer_id" } },
                  { recordId: { [Op.col]: "Appointment.id" } },
                ],
              },
              required: true,
            },
          ],
        },
      ],
      // raw: true,
    });

    const todayAppointmentsFeedbackModakurichi = await Appointment.findAll({
      where: { branchId: 3, campId: null },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Clinic",
                [Op.and]: [
                  {
                    date: {
                      [Op.gte]: today,
                      [Op.lt]: new Date(today.getTime() + 86400000),
                    },
                  },
                  { customerId: { [Op.col]: "Appointment.customer_id" } },
                  { recordId: { [Op.col]: "Appointment.id" } },
                ],
              },
              required: true,
              distinct: true,
              col: "record_id",
            },
          ],
        },
      ],
    });

    const totalAppointmentsFeedbackSivagiri = await Appointment.findAll({
      where: { branchId: 4, campId: null },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Clinic",
                [Op.and]: [
                  { customerId: { [Op.col]: "Appointment.customer_id" } },
                  { recordId: { [Op.col]: "Appointment.id" } },
                ],
              },
              required: true,
              distinct: true,
              col: "record_id",
            },
          ],
        },
      ],
    });

    const todayAppointmentsFeedbackSivagiri = await Appointment.findAll({
      where: { branchId: 4, campId: null },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Clinic",
                [Op.and]: [
                  {
                    date: {
                      [Op.gte]: today,
                      [Op.lt]: new Date(today.getTime() + 86400000),
                    },
                  },
                  { customerId: { [Op.col]: "Appointment.customer_id" } },
                  { recordId: { [Op.col]: "Appointment.id" } },
                ],
              },
              required: true,
              distinct: true,
              col: "record_id",
            },
          ],
        },
      ],
    });

    const totalMedicalCampFeedback = await Feedback.count({
      where: { module: "Medical Camp" },
      distinct: true,
      col: "record_id",
    });

    const todayMedicalCampFeedback = await Feedback.count({
      where: {
        module: "Medical Camp",
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
      distinct: true,
      col: "record_id",
    });

    const totalSpiritualTourFeedback = await Feedback.count({
      where: { module: "Spiritual Tour" },
      distinct: true,
      col: "record_id",
    });

    const todaySpiritualTourFeedback = await Feedback.count({
      where: {
        module: "Spiritual Tour",
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
      distinct: true,
      col: "record_id",
    });

    // total donation

    const totalDonationsKodumudi = await Donation.sum("amount", {
      where: { branchId: 1 },
    });
    const totalDonationsGanapathipalayam = await Donation.sum("amount", {
      where: { branchId: 2 },
    });
    const totalDonationsModakurichi = await Donation.sum("amount", {
      where: { branchId: 3 },
    });
    const totalDonationsSivagiri = await Donation.sum("amount", {
      where: { branchId: 4 },
    });

    const totalDonations = await Donation.sum("amount");

    // today donation

    const todayDonationsKodumudi = await Donation.sum("amount", {
      where: {
        branchId: 1,
        date: selectedDate,
      },
    });
    const todayDonationsGanapathipalayam = await Donation.sum("amount", {
      where: {
        branchId: 2,
        date: selectedDate,
      },
    });
    const todayDonationsModakurichi = await Donation.sum("amount", {
      where: {
        branchId: 3,
        date: selectedDate,
      },
    });
    const todayDonationsSivagiri = await Donation.sum("amount", {
      where: {
        branchId: 4,
        date: selectedDate,
      },
    });

    const todayDonations = await Donation.sum("amount", {
      where: {
        date: selectedDate,
      },
    });

    // total expenses

    const totalExpensesKodumudi = await Expense.sum("amount", {
      where: { branchId: 1 },
    });
    const totalExpensesGanapathipalayam = await Expense.sum("amount", {
      where: { branchId: 2 },
    });
    const totalExpensesModakurichi = await Expense.sum("amount", {
      where: { branchId: 3 },
    });
    const totalExpensesSivagiri = await Expense.sum("amount", {
      where: { branchId: 4 },
    });

    const totalExpenses = await Expense.sum("amount");

    // today expenses

    const todayExpensesKodumudi = await Expense.sum("amount", {
      where: {
        branchId: 1,
        date: selectedDate,
      },
    });
    const todayExpensesGanapathipalayam = await Expense.sum("amount", {
      where: {
        branchId: 2,
        date: selectedDate,
      },
    });
    const todayExpensesModakurichi = await Expense.sum("amount", {
      where: {
        branchId: 3,
        date: selectedDate,
      },
    });
    const todayExpensesSivagiri = await Expense.sum("amount", {
      where: {
        branchId: 4,
        date: selectedDate,
      },
    });

    const todayExpenses = await Expense.sum("amount", {
      where: {
        date: selectedDate,
      },
    });

    return {
      totalBillsKodumudi: consolidatedTotalBillKodumudi,
      totalBillsGanapathipalayam: consolidatedTotalBillGanapathipalayam,
      todayBillsKodumudi: consolidatedTodayBillKodumudi,
      todayBillsGanapathipalayam: consolidatedTodayBillGanapathipalayam,
      totalAppointmentsModakurichi: consolidatedTotalAppointmentsModakurichi,
      totalAppointmentsSivagiri: consolidatedTotalAppointmentsSivagiri,
      todayAppointmentsModakurichi: todayAppointmentsModakurichi,
      todayAppointmentsSivagiri: todayAppointmentsSivagiri,
      totalMedicalCampCount: totalMedicalCampsList,
      todayMedicalCampCount: todayMedicalCamps,
      totalSpiritualTourCount: totalSpiritualToursList,
      todaySpiritualTourCount: todaySpiritualTours,
      totalSpiritualToursBeneficiaries: totalSpiritualToursBeneficiaries,
      totalMedicalCampBeneficiaries: totalMedicalCampBeneficiaries,
      totalBillsFeedbackKodumudi: totalBillsFeedbackKodumudi?.length,
      todayBillsFeedbackKodumudi: todayBillsFeedbackKodumudi?.length,
      totalBillsFeedbackGanapathipalayam:
        totalBillsFeedbackGanapathipalayam?.length,
      todayBillsFeedbackGanapathipalayam:
        todayBillsFeedbackGanapathipalayam?.length,
      totalAppointmentsFeedbackModakurichi:
        totalAppointmentsFeedbackModakurichi?.length,
      todayAppointmentsFeedbackModakurichi:
        todayAppointmentsFeedbackModakurichi?.length,
      totalAppointmentsFeedbackSivagiri:
        totalAppointmentsFeedbackSivagiri?.length,
      todayAppointmentsFeedbackSivagiri:
        todayAppointmentsFeedbackSivagiri?.length,
      totalMedicalCampFeedback: totalMedicalCampFeedback,
      todayMedicalCampFeedback: todayMedicalCampFeedback,
      totalSpiritualTourFeedback: totalSpiritualTourFeedback,
      todaySpiritualTourFeedback: todaySpiritualTourFeedback,
      totalDonationsKodumudi,
      totalDonationsGanapathipalayam,
      totalDonationsModakurichi,
      totalDonationsSivagiri,
      totalDonations,
      todayDonationsKodumudi,
      todayDonationsGanapathipalayam,
      todayDonationsModakurichi,
      todayDonationsSivagiri,
      todayDonations,
      totalExpensesKodumudi,
      totalExpensesGanapathipalayam,
      totalExpensesModakurichi,
      totalExpensesSivagiri,
      todayExpensesKodumudi,
      todayExpensesGanapathipalayam,
      todayExpensesModakurichi,
      todayExpensesSivagiri,
      totalExpenses,
      totalBillsAdjustmentKodumudi,
      totalBillsAdjustmentGanapathipalayam,
      todayBillsAdjustmentKodumudi,
      todayBillsAdjustmentGanapathipalayam,
      todayExpenses,
    };
  } catch (error) {
    console.log("Error occurs while creating the taluk:", error);
    throw error;
  }
};

const getTotalReportForEmail = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selectedDate = moment(today).format("YYYY-MM-DD");

    // total bills Kodumudi

    const totalBillsAdjustmentKodumudi = await Adjustment.sum("quantity", {
      where: { branchId: 1 },
    });

    const totalBillsUnAccountedKodumudi = await UnAccountedData.sum("count", {
      where: { branchId: 1, module: "Restaurant" },
    });

    const consolidatedTotalBillKodumudi = totalBillsUnAccountedKodumudi;

    const totalBillsUnAccountedGanapathipalayam = await UnAccountedData.sum(
      "count",
      {
        where: { branchId: 2, module: "Restaurant" },
      }
    );

    const consolidatedTotalBillGanapathipalayam =
      totalBillsUnAccountedGanapathipalayam;

    // total appointments Modakurichi

    const totalBillsAdjustmentGanapathipalayam = await Adjustment.sum(
      "quantity",
      {
        where: { branchId: 2 },
      }
    );

    const totalAppointmentsUnAccountedModakurichi = await UnAccountedData.sum(
      "count",
      {
        where: { branchId: 3, module: "Clinic" },
      }
    );

    const consolidatedTotalAppointmentsModakurichi =
      totalAppointmentsUnAccountedModakurichi;

    // total appointments Sivagiri

    const totalAppointmentsUnAccountedSivagiri = await UnAccountedData.sum(
      "count",
      {
        where: { branchId: 4, module: "Clinic" },
      }
    );

    const consolidatedTotalAppointmentsSivagiri =
      totalAppointmentsUnAccountedSivagiri;

    // total medical camp

    const totalMedicalCampsList = await CampMaster.count();
    const totalSpiritualToursList = await SpiritualTour.count();

    // today count

    // const today = new Date();
    // today.setHours(0, 0, 0, 0);

    // const selectedDate = moment(today).format("YYYY-MM-DD");

    const todayBillsKodumudi = await Bill.sum("quantity", {
      where: {
        branchId: 1,
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const todayBillsAdjustmentKodumudi = await Adjustment.sum("quantity", {
      where: { branchId: 1, date: selectedDate },
    });

    const consolidatedTodayBillKodumudi =
      todayBillsKodumudi - todayBillsAdjustmentKodumudi;

    const todayBillsGanapathipalayam = await Bill.sum("quantity", {
      where: {
        branchId: 2,
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const todayBillsAdjustmentGanapathipalayam = await Adjustment.sum(
      "quantity",
      {
        where: { branchId: 2, date: selectedDate },
      }
    );

    const consolidatedTodayBillGanapathipalayam =
      todayBillsGanapathipalayam - todayBillsAdjustmentGanapathipalayam;

    const todayAppointmentsModakurichi = await Appointment.count({
      where: {
        branchId: 3,
        campId: null,
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const todayAppointmentsSivagiri = await Appointment.count({
      where: {
        branchId: 4,
        campId: null,
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const todayMedicalCamps = await CampMaster.count({
      where: {
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const todaySpiritualTours = await SpiritualTour.count({
      where: {
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
    });

    const totalSpiritualToursBeneficiaries = await TourPilgrim.count();
    const totalMedicalCampBeneficiaries = await Appointment.count({
      where: {
        [Op.not]: {
          campId: null,
        },
      },
    });

    // feedback

    const totalBillsFeedbackKodumudi = await Bill.findAll({
      where: { branchId: 1 },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Restaurant",
                [Op.and]: [
                  { customerId: { [Op.col]: "Bill.customer_id" } },
                  { recordId: { [Op.col]: "Bill.id" } },
                ],
              },
              required: true,
            },
          ],
        },
      ],
    });

    const todayBillsFeedbackKodumudi = await Bill.findAll({
      where: { branchId: 1 },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Restaurant",
                [Op.and]: [
                  {
                    date: {
                      [Op.gte]: today,
                      [Op.lt]: new Date(today.getTime() + 86400000),
                    },
                  },
                  { customerId: { [Op.col]: "Bill.customer_id" } },
                  { recordId: { [Op.col]: "Bill.id" } },
                ],
              },
              required: true,
              distinct: true,
              col: "record_id",
            },
          ],
        },
      ],
    });

    const totalBillsFeedbackGanapathipalayam = await Bill.findAll({
      where: { branchId: 2 },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Restaurant",
                [Op.and]: [
                  { customerId: { [Op.col]: "Bill.customer_id" } },
                  { recordId: { [Op.col]: "Bill.id" } },
                ],
              },
              required: true,
            },
          ],
        },
      ],
      // raw: true,
    });

    const todayBillsFeedbackGanapathipalayam = await Bill.findAll({
      where: { branchId: 2 },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Restaurant",
                [Op.and]: [
                  {
                    date: {
                      [Op.gte]: today,
                      [Op.lt]: new Date(today.getTime() + 86400000),
                    },
                  },
                  { customerId: { [Op.col]: "Bill.customer_id" } },
                  { recordId: { [Op.col]: "Bill.id" } },
                ],
              },
              required: true,
              distinct: true,
              col: "record_id",
            },
          ],
        },
      ],
    });

    const totalAppointmentsFeedbackModakurichi = await Appointment.findAll({
      where: { branchId: 3, campId: null },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Clinic",
                [Op.and]: [
                  { customerId: { [Op.col]: "Appointment.customer_id" } },
                  { recordId: { [Op.col]: "Appointment.id" } },
                ],
              },
              required: true,
            },
          ],
        },
      ],
      // raw: true,
    });

    const todayAppointmentsFeedbackModakurichi = await Appointment.findAll({
      where: { branchId: 3, campId: null },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Clinic",
                [Op.and]: [
                  {
                    date: {
                      [Op.gte]: today,
                      [Op.lt]: new Date(today.getTime() + 86400000),
                    },
                  },
                  { customerId: { [Op.col]: "Appointment.customer_id" } },
                  { recordId: { [Op.col]: "Appointment.id" } },
                ],
              },
              required: true,
              distinct: true,
              col: "record_id",
            },
          ],
        },
      ],
    });

    const totalAppointmentsFeedbackSivagiri = await Appointment.findAll({
      where: { branchId: 4, campId: null },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Clinic",
                [Op.and]: [
                  { customerId: { [Op.col]: "Appointment.customer_id" } },
                  { recordId: { [Op.col]: "Appointment.id" } },
                ],
              },
              required: true,
              distinct: true,
              col: "record_id",
            },
          ],
        },
      ],
    });

    const todayAppointmentsFeedbackSivagiri = await Appointment.findAll({
      where: { branchId: 4, campId: null },
      required: true,
      include: [
        {
          model: Customer,
          as: "customer",
          required: true,
          include: [
            {
              model: Feedback,
              as: "feedbackDetail",
              where: {
                module: "Clinic",
                [Op.and]: [
                  {
                    date: {
                      [Op.gte]: today,
                      [Op.lt]: new Date(today.getTime() + 86400000),
                    },
                  },
                  { customerId: { [Op.col]: "Appointment.customer_id" } },
                  { recordId: { [Op.col]: "Appointment.id" } },
                ],
              },
              required: true,
              distinct: true,
              col: "record_id",
            },
          ],
        },
      ],
    });

    const totalMedicalCampFeedback = await Feedback.count({
      where: { module: "Medical Camp" },
      distinct: true,
      col: "record_id",
    });

    const todayMedicalCampFeedback = await Feedback.count({
      where: {
        module: "Medical Camp",
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
      distinct: true,
      col: "record_id",
    });

    const totalSpiritualTourFeedback = await Feedback.count({
      where: { module: "Spiritual Tour" },
      distinct: true,
      col: "record_id",
    });

    const todaySpiritualTourFeedback = await Feedback.count({
      where: {
        module: "Spiritual Tour",
        createdAt: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 86400000),
        },
      },
      distinct: true,
      col: "record_id",
    });

    // total donation

    const totalDonationsKodumudi = await Donation.sum("amount", {
      where: { branchId: 1 },
    });
    const totalDonationsGanapathipalayam = await Donation.sum("amount", {
      where: { branchId: 2 },
    });
    const totalDonationsModakurichi = await Donation.sum("amount", {
      where: { branchId: 3 },
    });
    const totalDonationsSivagiri = await Donation.sum("amount", {
      where: { branchId: 4 },
    });

    const totalDonations = await Donation.sum("amount");

    // today donation

    const todayDonationsKodumudi = await Donation.sum("amount", {
      where: {
        branchId: 1,
        date: selectedDate,
      },
    });
    const todayDonationsGanapathipalayam = await Donation.sum("amount", {
      where: {
        branchId: 2,
        date: selectedDate,
      },
    });
    const todayDonationsModakurichi = await Donation.sum("amount", {
      where: {
        branchId: 3,
        date: selectedDate,
      },
    });
    const todayDonationsSivagiri = await Donation.sum("amount", {
      where: {
        branchId: 4,
        date: selectedDate,
      },
    });

    const todayDonations = await Donation.sum("amount", {
      where: {
        date: selectedDate,
      },
    });

    // total expenses

    const totalExpensesKodumudi = await Expense.sum("amount", {
      where: { branchId: 1 },
    });
    const totalExpensesGanapathipalayam = await Expense.sum("amount", {
      where: { branchId: 2 },
    });
    const totalExpensesModakurichi = await Expense.sum("amount", {
      where: { branchId: 3 },
    });
    const totalExpensesSivagiri = await Expense.sum("amount", {
      where: { branchId: 4 },
    });

    const totalExpenses = await Expense.sum("amount");

    // today expenses

    const todayExpensesKodumudi = await Expense.sum("amount", {
      where: {
        branchId: 1,
        date: selectedDate,
      },
    });
    const todayExpensesGanapathipalayam = await Expense.sum("amount", {
      where: {
        branchId: 2,
        date: selectedDate,
      },
    });
    const todayExpensesModakurichi = await Expense.sum("amount", {
      where: {
        branchId: 3,
        date: selectedDate,
      },
    });
    const todayExpensesSivagiri = await Expense.sum("amount", {
      where: {
        branchId: 4,
        date: selectedDate,
      },
    });

    const todayExpenses = await Expense.sum("amount", {
      where: {
        date: selectedDate,
      },
    });

    return {
      totalBillsKodumudi: consolidatedTotalBillKodumudi,
      totalBillsGanapathipalayam: consolidatedTotalBillGanapathipalayam,
      todayBillsKodumudi: consolidatedTodayBillKodumudi,
      todayBillsGanapathipalayam: consolidatedTodayBillGanapathipalayam,
      totalAppointmentsModakurichi: consolidatedTotalAppointmentsModakurichi,
      totalAppointmentsSivagiri: consolidatedTotalAppointmentsSivagiri,
      todayAppointmentsModakurichi: todayAppointmentsModakurichi,
      todayAppointmentsSivagiri: todayAppointmentsSivagiri,
      totalMedicalCampCount: totalMedicalCampsList,
      todayMedicalCampCount: todayMedicalCamps,
      totalSpiritualTourCount: totalSpiritualToursList,
      todaySpiritualTourCount: todaySpiritualTours,
      totalSpiritualToursBeneficiaries: totalSpiritualToursBeneficiaries,
      totalMedicalCampBeneficiaries: totalMedicalCampBeneficiaries,
      totalBillsFeedbackKodumudi: totalBillsFeedbackKodumudi?.length,
      todayBillsFeedbackKodumudi: todayBillsFeedbackKodumudi?.length,
      totalBillsFeedbackGanapathipalayam:
        totalBillsFeedbackGanapathipalayam?.length,
      todayBillsFeedbackGanapathipalayam:
        todayBillsFeedbackGanapathipalayam?.length,
      totalAppointmentsFeedbackModakurichi:
        totalAppointmentsFeedbackModakurichi?.length,
      todayAppointmentsFeedbackModakurichi:
        todayAppointmentsFeedbackModakurichi?.length,
      totalAppointmentsFeedbackSivagiri:
        totalAppointmentsFeedbackSivagiri?.length,
      todayAppointmentsFeedbackSivagiri:
        todayAppointmentsFeedbackSivagiri?.length,
      totalMedicalCampFeedback: totalMedicalCampFeedback,
      todayMedicalCampFeedback: todayMedicalCampFeedback,
      totalSpiritualTourFeedback: totalSpiritualTourFeedback,
      todaySpiritualTourFeedback: todaySpiritualTourFeedback,
      totalDonationsKodumudi,
      totalDonationsGanapathipalayam,
      totalDonationsModakurichi,
      totalDonationsSivagiri,
      totalDonations,
      todayDonationsKodumudi,
      todayDonationsGanapathipalayam,
      todayDonationsModakurichi,
      todayDonationsSivagiri,
      todayDonations,
      totalExpensesKodumudi,
      totalExpensesGanapathipalayam,
      totalExpensesModakurichi,
      totalExpensesSivagiri,
      todayExpensesKodumudi,
      todayExpensesGanapathipalayam,
      todayExpensesModakurichi,
      todayExpensesSivagiri,
      totalExpenses,
      totalBillsAdjustmentKodumudi,
      totalBillsAdjustmentGanapathipalayam,
      todayBillsAdjustmentKodumudi,
      todayBillsAdjustmentGanapathipalayam,
      todayExpenses,
    };
  } catch (error) {
    console.log("Error occurs while creating the taluk:", error);
    throw error;
  }
};

const createVillage = async (data, branchId, userId) => {
  try {
    const villageData = { ...data };
    const village = await Village.create(villageData);
    return village;
  } catch (error) {
    console.log("Error occurs while creating the area:", error);
    throw error;
  }
};

const getAllVillage = async (page, size, search) => {
  try {
    const { limit, offset } = getPagination(page, size);

    const villageSearch = search ? { name: { [Op.iLike]: `%${search}%` } } : {};

    return await Village.findAll({
      where: villageSearch,
      required: false,
      include: [
        {
          model: Area,
          as: "area",
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          required: false,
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
      limit,
      offset,
    });
  } catch (error) {
    console.log("Error occurs while creating the area:", error);
    throw error;
  }
};

const getAllSources = async () => {
  try {
    return await SourceMaster.findAll({ order: [["id", "ASC"]] });
  } catch (error) {
    console.log("Error occurs while getting all sources:", error);
    throw error;
  }
};

const getAllExpensesCategory = async (page, size, search) => {
  try {
    return await ExpensesCategoryMaster.findAll();
  } catch (error) {
    console.log("Error occurs while getting all expenses:", error);
    throw error;
  }
};

module.exports = {
  getAllMasterAreaList,
  getAllCity,
  createCity,
  getAllTaluk,
  getAllReasonList,
  getAllConsultantList,
  getAllSectionList,
  createSection,
  getAllPermissionList,
  createPermission,
  getPermissionDetailById,
  getAllDepartmentList,
  getAllBranches,
  getTotalReport,
  createVillage,
  getAllVillage,
  getAllSources,
  getAllExpensesCategory,
  getTotalReportForEmail,
};
