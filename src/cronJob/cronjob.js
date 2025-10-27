const nodemailer = require("../nodemailer/nodemailer.js");
const cron = require("node-cron");
const { Op } = require("sequelize");
const moment = require("moment");


const { Bill, Appointment, Adjustment, UnAccountedData } =
  require("../config/db")?.models;

const { getTotalReportForEmail } = require("../service/masterService");

// assign task using cronJobs

cron.schedule("0 21 * * *", function () {
  assignJob();
});

const saveTotalCount = async () => {
  // today count

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const selectedDate = moment(today).format("YYYY-MM-DD");

  // total bills kodumudi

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

  const totalBillsUnAccountedKodumudi = await UnAccountedData.sum("count", {
    where: { branchId: 1, module: "Restaurant" },
  });

  const consolidatedTotalBillKodumudi =
    todayBillsKodumudi -
    todayBillsAdjustmentKodumudi +
    totalBillsUnAccountedKodumudi;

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

  const totalBillsUnAccountedGanapathipalayam = await UnAccountedData.sum(
    "count",
    {
      where: { branchId: 2, module: "Restaurant" },
    }
  );

  const consolidatedTotalBillGanapathipalayam =
    todayBillsGanapathipalayam -
    todayBillsAdjustmentGanapathipalayam +
    totalBillsUnAccountedGanapathipalayam;

  // update call for bills

  const updateTotalBillKodumudi = await UnAccountedData.update(
    { count: consolidatedTotalBillKodumudi },
    {
      where: { module: "Restaurant", branchId: 1 },
    }
  );

  const updateTotalBillGanapathipalayam = await UnAccountedData.update(
    { count: consolidatedTotalBillGanapathipalayam },
    {
      where: { module: "Restaurant", branchId: 2 },
    }
  );

  // total appointments Modakurichi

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

  const consolidatedTotalAppointmentsModakurichi =
    todayAppointmentsModakurichi + totalAppointmentsUnAccountedModakurichi;

  // total appointments Sivagiri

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

  const consolidatedTotalAppointmentsSivagiri =
    todayAppointmentsSivagiri + totalAppointmentsUnAccountedSivagiri;

  // update call for appointments

  const updateTotalAppointmentsModakurichi = await UnAccountedData.update(
    { count: consolidatedTotalAppointmentsModakurichi },
    {
      where: { module: "Clinic", branchId: 3 },
    }
  );

  const updateTotalAppointmentsSivagiri = await UnAccountedData.update(
    { count: consolidatedTotalAppointmentsSivagiri },
    {
      where: { module: "Clinic", branchId: 4 },
    }
  );

  // console.log("updateTotalBillKodumudi", updateTotalBillKodumudi);
};

const getHtmlContent = async () => {
  const data = await getTotalReportForEmail();

  const {
    totalBillsKodumudi,
    totalBillsGanapathipalayam,
    todayBillsKodumudi,
    todayBillsGanapathipalayam,
    totalAppointmentsModakurichi,
    totalAppointmentsSivagiri,
    todayAppointmentsModakurichi,
    todayAppointmentsSivagiri,
    totalMedicalCampCount,
    todayMedicalCampCount,
    totalSpiritualTourCount,
    todaySpiritualTourCount,
    totalSpiritualToursBeneficiaries,
    totalMedicalCampBeneficiaries,
    totalBillsFeedbackKodumudi,
    todayBillsFeedbackKodumudi,
    totalBillsFeedbackGanapathipalayam,
    todayBillsFeedbackGanapathipalayam,
    totalAppointmentsFeedbackModakurichi,
    todayAppointmentsFeedbackModakurichi,
    totalAppointmentsFeedbackSivagiri,
    todayAppointmentsFeedbackSivagiri,
    totalMedicalCampFeedback,
    todayMedicalCampFeedback,
    totalSpiritualTourFeedback,
    todaySpiritualTourFeedback,
    totalDonationsKodumudi,
    totalDonationsGanapathipalayam,
    totalDonationsModakurichi,
    totalDonationsSivagiri,
    todayDonationsKodumudi,
    todayDonationsGanapathipalayam,
    todayDonationsModakurichi,
    todayDonationsSivagiri,
    totalExpensesKodumudi,
    totalExpensesGanapathipalayam,
    totalExpensesModakurichi,
    totalExpensesSivagiri,
    todayExpensesKodumudi,
    todayExpensesGanapathipalayam,
    todayExpensesModakurichi,
    todayExpensesSivagiri,
    totalBillsAdjustmentKodumudi,
    totalBillsAdjustmentGanapathipalayam,
    todayBillsAdjustmentKodumudi,
    todayBillsAdjustmentGanapathipalayam,
    totalDonations,
    todayDonations,
    totalExpenses,
    todayExpenses,
  } = data;

  const restaurantInformation = [
    {
      name: "Restaurant Information",
      total: "",
      today: "",
    },
    {
      name: "",
      total: "Kodumudi",
      today: "Ganapathipalayam",
    },
    {
      name: "Meals As Of Today",
      total: todayBillsKodumudi || 0,
      today: todayBillsGanapathipalayam || 0,
    },
    {
      name: "Adjustment As Of Today",
      total: todayBillsAdjustmentKodumudi || 0,
      today: todayBillsAdjustmentGanapathipalayam || 0,
    },
    {
      name: "Meals Overall",
      total: totalBillsKodumudi || 0,
      today: totalBillsGanapathipalayam || 0,
    },
    {
      name: "Adjustment Overall",
      total: totalBillsAdjustmentKodumudi || 0,
      today: totalBillsAdjustmentGanapathipalayam || 0,
    },
    {
      name: "Feedback Calls As Of Today",
      total: todayBillsFeedbackKodumudi || 0,
      today: todayBillsFeedbackGanapathipalayam || 0,
    },
    {
      name: "Feedback Calls Overall",
      total: totalBillsFeedbackKodumudi || 0,
      today: totalBillsFeedbackGanapathipalayam || 0,
    },
  ];

  const appointmentInformation = [
    {
      name: "Appointments Information",
      total: "",
      today: "",
    },
    {
      name: "",
      total: "Modakurichi",
      today: "Sivagiri",
    },
    {
      name: "Appointments As Of Today",
      total: todayAppointmentsModakurichi || 0,
      today: todayAppointmentsSivagiri || 0,
    },
    {
      name: "Appointments Overall",
      total: totalAppointmentsModakurichi || 0,
      today: totalAppointmentsSivagiri || 0,
    },
    {
      name: "Feedback Call As Of Today",
      total: todayAppointmentsFeedbackModakurichi || 0,
      today: todayAppointmentsFeedbackSivagiri || 0,
    },
    {
      name: "Feedback Call Overall",
      total: totalAppointmentsFeedbackModakurichi || 0,
      today: totalAppointmentsFeedbackSivagiri || 0,
    },
  ];

  const medicalCampInformation = [
    {
      name: "Medical Camp Information",
      total: "",
    },
    {
      name: "Medical Camps Overall",
      total: totalMedicalCampCount || 0,
    },
    {
      name: "Medical Camps Beneficiaries",
      total: totalMedicalCampBeneficiaries || 0,
    },
    {
      name: "Feedback Call As Of Today",
      total: todayMedicalCampFeedback || 0,
    },
    {
      name: "Feedback Call Overall",
      total: totalMedicalCampFeedback || 0,
    },
  ];

  const spiritualTourInformation = [
    {
      name: "Spiritual Tour Information",
      total: "",
    },
    {
      name: "Spiritual Tours Overall",
      total: totalSpiritualTourCount || 0,
    },
    {
      name: "Spiritual Tours Beneficiaries",
      total: totalSpiritualToursBeneficiaries || 0,
    },
    {
      name: "Feedback Call As Of Today",
      total: todaySpiritualTourFeedback || 0,
    },
    {
      name: "Feedback Call Overall",
      total: totalSpiritualTourFeedback || 0,
    },
  ];

  const donationsInformation = [
    {
      name: "Donations Information",
      total: "",
    },
    {
      name: "Donations Overall",
      total: totalDonations || 0,
    },
    {
      name: "Donations As Of Today",
      total: todayDonations || 0,
    },
  ];

  const expensesInformation = [
    {
      name: "Expenses Information",
      total: "",
    },
    {
      name: "Expenses Overall",
      total: totalExpenses || 0,
    },
    {
      name: "Expenses As Of Today",
      total: todayExpenses || 0,
    },
  ];

  const restaurantRows = restaurantInformation
    .map((info, index) => {
      const borderTopStyle = index === 0 ? "1px solid #E5E7EB" : "none";
      const borderLeftStyle = index === 0 ? "none" : "1px solid #E5E7EB";
      const titleBgcStyle = index === 0 ? "rgba(199, 221, 199, 0.19)" : "auto";
      const titleColorStyle = index === 0 ? "#597F59" : "#757575";
      const titleFontSizeStyle = index === 0 ? "10px" : "10px";
      const titleWidthStyle = index === 0 ? "100%" : "34%";
      const titleOthersWidthStyle = index === 0 ? "0" : "33%";
      const paddingStyle = index === 0 ? "15px 0" : "10px 0";
      const colorStyle = index === 1 ? "#597F59" : "#757575";
      const marginTopStyle = index === 0 ? "50px" : "0px";

      return `
 
          <div class="row" style="width: 100%; margin-top:${marginTopStyle}; display: flex; flex-direction: row; justify-content: space-between; color: #000; background-color:${titleBgcStyle};">
              <div class="info-item" style="width: ${titleWidthStyle};display:flex; flex-wrap:nowrap; padding:${paddingStyle}; padding-left:20px; font-size: ${titleFontSizeStyle}; font-weight: 600; color: ${titleColorStyle}; text-align: left; border: 1px solid #E5E7EB; border-top: ${borderTopStyle}; border-right: none;">${info?.name}</div>
              <div class="info-item" style="width: ${titleOthersWidthStyle}; padding:${paddingStyle}; font-size: 10px; font-weight: 500; color:${colorStyle}; text-align: center; border: 1px solid #E5E7EB; border-top: ${borderTopStyle};border-left:${borderLeftStyle};  border-right: none;">${info?.total}</div>
              <div class="info-item" style="width: ${titleOthersWidthStyle}; padding:${paddingStyle}; font-size: 10px; font-weight: 500;  color:${colorStyle}; text-align: center; border: 1px solid #E5E7EB; border-left:${borderLeftStyle}; border-top: ${borderTopStyle}; ">${info?.today}</div>
          </div>
    
          `;
    })
    .join("");

  const appointmentRows = appointmentInformation
    .map((info, index) => {
      const borderTopStyle = index === 0 ? "1px solid #E5E7EB" : "none";
      const borderLeftStyle = index === 0 ? "none" : "1px solid #E5E7EB";
      const titleBgcStyle = index === 0 ? "rgba(199, 221, 199, 0.19)" : "auto";
      const titleColorStyle = index === 0 ? "#597F59" : "#757575";
      const titleFontSizeStyle = index === 0 ? "10px" : "10px";
      const titleWidthStyle = index === 0 ? "100%" : "34%";
      const titleOthersWidthStyle = index === 0 ? "0" : "33%";
      const paddingStyle = index === 0 ? "15px 0" : "10px 0";
      const colorStyle = index === 1 ? "#597F59" : "#757575";
      const marginTopStyle = index === 0 ? "50px" : "0px";

      return `

        <div class="row" style="width: 100%; margin-top:${marginTopStyle}; display: flex; flex-direction: row; justify-content: space-between; color: #000; background-color:${titleBgcStyle};">
            <div class="info-item" style="width: ${titleWidthStyle};display:flex; flex-wrap:nowrap; padding:${paddingStyle}; padding-left:20px; font-size: ${titleFontSizeStyle}; font-weight: 600; color: ${titleColorStyle}; text-align: left; border: 1px solid #E5E7EB; border-top: ${borderTopStyle}; border-right: none;">${info?.name}</div>
            <div class="info-item" style="width: ${titleOthersWidthStyle}; padding:${paddingStyle}; font-size: 10px; font-weight: 500; color:${colorStyle}; text-align: center; border: 1px solid #E5E7EB; border-top: ${borderTopStyle};border-left:${borderLeftStyle};  border-right: none;">${info?.total}</div>
            <div class="info-item" style="width: ${titleOthersWidthStyle}; padding:${paddingStyle}; font-size: 10px; font-weight: 500;  color:${colorStyle}; text-align: center; border: 1px solid #E5E7EB; border-left:${borderLeftStyle}; border-top: ${borderTopStyle}; ">${info?.today}</div>
        </div>
  
        `;
    })
    .join("");

  const medicalCampRows = medicalCampInformation
    .map((info, index) => {
      const borderTopStyle = index === 0 ? "1px solid #E5E7EB" : "none";
      const borderLeftStyle = index === 0 ? "none" : "1px solid #E5E7EB";
      const titleBgcStyle = index === 0 ? "rgba(199, 221, 199, 0.19)" : "auto";
      const titleColorStyle = index === 0 ? "#597F59" : "#757575";
      const titleFontSizeStyle = index === 0 ? "10px" : "10px";
      const titleWidthStyle = index === 0 ? "100%" : "50%";
      const titleOthersWidthStyle = index === 0 ? "0" : "50%";
      const paddingStyle = index === 0 ? "15px 0" : "10px 0";
      const colorStyle = index === 1 ? "#597F59" : "#757575";
      const marginTopStyle = index === 0 ? "50px" : "0px";

      return `

      <div class="row" style="width: 100%; margin-top:${marginTopStyle}; display: flex; flex-direction: row; justify-content: space-between; color: #000; background-color:${titleBgcStyle};">
          <div class="info-item" style="width: ${titleWidthStyle};display:flex; flex-wrap:nowrap; padding:${paddingStyle}; padding-left:20px; font-size: ${titleFontSizeStyle}; font-weight: 600; color: ${titleColorStyle}; text-align: left; border: 1px solid #E5E7EB; border-top: ${borderTopStyle}; border-right: none;">${info?.name}</div>
          <div class="info-item" style="width: ${titleOthersWidthStyle}; padding:${paddingStyle}; font-size: 10px; font-weight: 500;  color:${colorStyle}; text-align: center; border: 1px solid #E5E7EB; border-left:${borderLeftStyle}; border-top: ${borderTopStyle}; ">${info?.total}</div>
      </div>

      `;
    })
    .join("");

  const spiritualTourRows = spiritualTourInformation
    .map((info, index) => {
      const borderTopStyle = index === 0 ? "1px solid #E5E7EB" : "none";
      const borderLeftStyle = index === 0 ? "none" : "1px solid #E5E7EB";
      const titleBgcStyle = index === 0 ? "rgba(199, 221, 199, 0.19)" : "auto";
      const titleColorStyle = index === 0 ? "#597F59" : "#757575";
      const titleFontSizeStyle = index === 0 ? "10px" : "10px";
      const titleWidthStyle = index === 0 ? "100%" : "50%";
      const titleOthersWidthStyle = index === 0 ? "0" : "50%";
      const paddingStyle = index === 0 ? "15px 0" : "10px 0";
      const colorStyle = index === 1 ? "#597F59" : "#757575";
      const marginTopStyle = index === 0 ? "50px" : "0px";
      return `

    <div class="row" style="width: 100%; margin-top:${marginTopStyle}; display: flex; flex-direction: row; justify-content: space-between; color: #000; background-color:${titleBgcStyle};">
        <div class="info-item" style="width: ${titleWidthStyle};display:flex; flex-wrap:nowrap; padding:${paddingStyle}; padding-left:20px; font-size: ${titleFontSizeStyle}; font-weight: 600; color: ${titleColorStyle}; text-align: left; border: 1px solid #E5E7EB; border-top: ${borderTopStyle}; border-right: none;">${info?.name}</div>
        <div class="info-item" style="width: ${titleOthersWidthStyle}; padding:${paddingStyle}; font-size: 10px; font-weight: 500;  color:${colorStyle}; text-align: center; border: 1px solid #E5E7EB; border-left:${borderLeftStyle}; border-top: ${borderTopStyle}; ">${info?.total}</div>
    </div>

    `;
    })
    .join("");

  const donationsRows = donationsInformation
    .map((info, index) => {
      const borderTopStyle = index === 0 ? "1px solid #E5E7EB" : "none";
      const borderLeftStyle = index === 0 ? "none" : "1px solid #E5E7EB";
      const titleBgcStyle = index === 0 ? "rgba(199, 221, 199, 0.19)" : "auto";
      const titleColorStyle = index === 0 ? "#597F59" : "#757575";
      const titleFontSizeStyle = index === 0 ? "10px" : "10px";
      const titleWidthStyle = index === 0 ? "100%" : "50%";
      const titleOthersWidthStyle = index === 0 ? "0" : "50%";
      const paddingStyle = index === 0 ? "15px 0" : "10px 0";
      const colorStyle = index === 1 ? "#597F59" : "#757575";
      const marginTopStyle = index === 0 ? "50px" : "0px";

      return `

    <div class="row" style="width: 100%; margin-top:${marginTopStyle}; display: flex; flex-direction: row; justify-content: space-between; color: #000; background-color:${titleBgcStyle};">
        <div class="info-item" style="width: ${titleWidthStyle};display:flex; flex-wrap:nowrap; padding:${paddingStyle}; padding-left:20px; font-size: ${titleFontSizeStyle}; font-weight: 600; color: ${titleColorStyle}; text-align: left; border: 1px solid #E5E7EB; border-top: ${borderTopStyle}; border-right: none;">${info?.name}</div>
        <div class="info-item" style="width: ${titleOthersWidthStyle}; padding:${paddingStyle}; font-size: 10px; font-weight: 500;  color:${colorStyle}; text-align: center; border: 1px solid #E5E7EB; border-left:${borderLeftStyle}; border-top: ${borderTopStyle}; ">${info?.total}</div>
    </div>

    `;
    })
    .join("");

  const expensesRows = expensesInformation
    .map((info, index) => {
      const borderTopStyle = index === 0 ? "1px solid #E5E7EB" : "none";
      const borderLeftStyle = index === 0 ? "none" : "1px solid #E5E7EB";
      const titleBgcStyle = index === 0 ? "rgba(199, 221, 199, 0.19)" : "auto";
      const titleColorStyle = index === 0 ? "#597F59" : "#757575";
      const titleFontSizeStyle = index === 0 ? "10px" : "10px";
      const titleWidthStyle = index === 0 ? "100%" : "50%";
      const titleOthersWidthStyle = index === 0 ? "0" : "50%";
      const paddingStyle = index === 0 ? "15px 0" : "10px 0";
      const colorStyle = index === 1 ? "#597F59" : "#757575";
      const marginTopStyle = index === 0 ? "50px" : "0px";

      return `

      <div class="row" style="width: 100%; margin-top:${marginTopStyle}; display: flex; flex-direction: row; justify-content: space-between; color: #000; background-color:${titleBgcStyle};">
          <div class="info-item" style="width: ${titleWidthStyle};display:flex; flex-wrap:nowrap; padding:${paddingStyle}; padding-left:20px; font-size: ${titleFontSizeStyle}; font-weight: 600; color: ${titleColorStyle}; text-align: left; border: 1px solid #E5E7EB; border-top: ${borderTopStyle}; border-right: none;">${info?.name}</div>
          <div class="info-item" style="width: ${titleOthersWidthStyle}; padding:${paddingStyle}; font-size: 10px; font-weight: 500;  color:${colorStyle}; text-align: center; border: 1px solid #E5E7EB; border-left:${borderLeftStyle}; border-top: ${borderTopStyle}; ">${info?.total}</div>
      </div>

      `;
    })
    .join("");

  const htmlContent = ` 
    
    <div class="container" style="width:100%; display: flex; flex-direction: column; justify-content: flex-start; margin-bottom: 50px; max-height:auto,">
    <div class="bills" style="width: 100%; display: flex; flex-direction: column; align-items: space-between; margin:50px 0px; padding:10px 20px; border: 1px solid #e0e0e0; border-radius: 5px; max-height:auto,">
     
    <div class="content" style="width: 100%; display: flex; flex-direction: row; justify-content: space-between;margin:50px 0px; align-items:  flex-start,">
      <div class="info-list-one" style="width: 100%; display: flex; flex-direction: column; justify-content: flex-start; align-items: center; margin: 15px 0 10px 0,">
        <div class="info-list" style="width:100%; display: flex; flex-direction: row; justify-content: space-between; align-items: center; margin-bottom: "23px",
       ">

          ${restaurantRows}
        </div>
      </div>
    </div>
  </div>

  <div class="appointments" style="width: 60vw; display: flex; flex-direction: column; align-items: space-between;border: 1px solid #e0e0e0; border-radius: 5px; margin:50px 0px; padding:10px 20px,">
  
    <div class="content" style="width: 60vw; display: flex; flex-direction: row; justify-content: space-between; margin:50px 0px; align-items:  flex-start,">
      <div class="info-list-one" style="width: 60vw; display: flex; flex-direction: column;justify-content: flex-start; align-items: center; margin: 15px 0 10px 0,">
        <div class="info-list" style="width:60vw; display: flex; flex-direction: row;justify-content: space-between; align-items: center;margin-bottom: "23px",
      ">
        ${appointmentRows}
       </div>
      </div>
    </div>
  </div>

<div class="medicalCamp" style="width: 60vw; display: flex; flex-direction: column; align-items: space-between;border: 1px solid #e0e0e0; border-radius: 5px; margin:50px 0px; padding:10px 20px,">

  <div class="content" style="width: 60vw; display: flex; flex-direction: row; justify-content: space-between; margin:50px 0px; align-items:  flex-start,">
    <div class="info-list-one" style="width: 60vw; display: flex; flex-direction: column;justify-content: flex-start; align-items: center; margin: 15px 0 10px 0,">
      <div class="info-list" style="width:60vw; display: flex; flex-direction: row;justify-content: space-between; align-items: center;margin-bottom: "23px",
     ">
        ${medicalCampRows}
      </div>
    </div>
  </div>
</div>

<div class="spiritualTour" style="width: 60vw; display: flex; flex-direction: column; align-items: space-between;border: 1px solid #e0e0e0; border-radius: 5px; margin:50px 0px; padding:10px 20px,">

  <div class="content" style="width: 60vw; display: flex; flex-direction: row; justify-content: space-between;align-items:  flex-start,">
    <div class="info-list-one" style="width: 60vw; display: flex; flex-direction: column;justify-content: flex-start; align-items: center; margin: 15px 0 10px 0,">
      <div class="info-list" style="width:60vw; display: flex; flex-direction: row;justify-content: space-between; align-items: center;margin-bottom: "23px",
     ">
        ${spiritualTourRows}
      </div>
    </div>
  </div>
</div>

<div class="donations" style="width: 60vw; display: flex; flex-direction: column; align-items: space-between;border: 1px solid #e0e0e0; border-radius: 5px; margin:50px 0px; padding:10px 20px,">

  <div class="content" style="width: 60vw; display: flex; flex-direction: row; justify-content: space-between;align-items:  flex-start,">
    <div class="info-list-one" style="width: 60vw; display: flex; flex-direction: column;justify-content: flex-start; align-items: center; margin: 15px 0 10px 0,">
      <div class="info-list" style="width:60vw; display: flex; flex-direction: row;justify-content: space-between; align-items: center;margin-bottom: "23px",
     ">
        ${donationsRows}
      </div>
    </div>
 </div>
</div>


<div class="expenses" style="width: 60vw; display: flex; flex-direction: column; align-items: space-between;border: 1px solid #e0e0e0; border-radius: 5px; margin:50px 0px; padding:10px 20px,">

  <div class="content" style="width: 60vw; display: flex; flex-direction: row; justify-content: space-between;align-items:  flex-start,">
    <div class="info-list-one" style="width: 60vw; display: flex; flex-direction: column;justify-content: flex-start; align-items: center; margin: 15px 0 10px 0,">
      <div class="info-list" style="width:60vw; display: flex; flex-direction: row;justify-content: space-between; align-items: center;margin-bottom: "23px",
     ">
        ${expensesRows}
      </div>
    </div>
  </div>
</div>

</div>`;

  return htmlContent;
};

const assignJob = async (req, res, next) => {
  const saveTotal = await saveTotalCount();
  const htmlContent = await getHtmlContent();

  let filteredEmails = ["drcshivkumar@gmail.com"];

  nodemailer.sendMail(filteredEmails, htmlContent);
};

module.exports = { assignJob };
