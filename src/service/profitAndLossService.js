const { Op, Sequelize } = require("sequelize");
const { getFormedFilters, getPagination } = require("../util");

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
const moment = require("moment");

const getProfitAndLossSummary = async ({
  filters,
  filterType,
  fromMonth,
  toMonth,
  month,
}) => {
  try {
    const selectedFromMonth = moment.utc(fromMonth).format("YYYY-MM");
    const selectedToMonth = moment.utc(toMonth).format("YYYY-MM");
    const selectedMonth = moment.utc(month).format("YYYY-MM");

    // const fromMonth = "2023-08";
    // const toMonth = "2024-10";

    const rows = [];

    let monthsList = [];
    let monthsListForExcel = [];

    let index = 0;

    if (fromMonth && toMonth) {
      monthsList = getMonthNames(selectedFromMonth, selectedToMonth);
    } else {
      monthsList = getAllDatesInMonthForHeader(selectedMonth);
      monthsListForExcel = getAllDatesInMonthForExcelHeader(selectedMonth);
    }

    // console.log(monthsList);

    let tableHeaderCells;

    if (fromMonth && toMonth) {
      tableHeaderCells = ["Items", "Overall", ...monthsList];
    } else {
      tableHeaderCells = ["Items", "Overall", ...monthsListForExcel];
    }

    let monthsRangeList;

    if (fromMonth && toMonth) {
      monthsRangeList = getMonthRange(fromMonth, toMonth);
    } else {
      monthsRangeList = getAllDatesInMonth(selectedMonth);
    }

    // bill

    let billSectionTitle = [
      { Items: "Restaurant", isTitle: true },
      { Overall: null },
    ];
    let billsForKodumudi = [{ Items: "Kodumudi" }];
    let billsForGanapathipalayam = [{ Items: "Ganapathipalayam" }];
    let totalBills = [{ Items: "Total" }];
    let totalBillsRevenue = [{ Items: "Revenue", isTitle: true }];

    // appointment

    let appointmentSectionTitle = [{ Items: "Clinic", isTitle: true }];
    let appointmentForModakurichi = [{ Items: "Modakurichi" }];
    let appointmentForSivagiri = [{ Items: "Sivagiri" }];
    let totalAppointments = [{ Items: "Total" }];
    let totalAppointmentsRevenue = [{ Items: "Revenue", isTitle: true }];

    // expense

    let expensesSectionTitle = [{ Items: "Expenses", isTitle: true }];
    let salaryExpenses = [{ Items: "Salary" }];
    let rentExpenses = [{ Items: "Rent" }];
    let internetExpenses = [{ Items: "Internet" }];
    let ebExpenses = [{ Items: "EB" }];
    let fuelExpenses = [{ Items: "Fuel" }];
    let pettyCashExpenses = [{ Items: "Petty Cash" }];
    let unavagamExpenses = [{ Items: "Unavagam" }];
    let yathraiExpenses = [{ Items: "Yathrai" }];
    let officeExpenses = [{ Items: "BJP Office" }];
    let otherExpenses = [{ Items: "Other Expenses" }];

    let totalExpenses = [{ Items: "Total", isTitle: true }];

    // donation

    let donations = [{ Items: "Donation", isTitle: true }];

    // p&l

    let profitAndLoss = [{ Items: "P&L", isTitle: true }];

    const excelExport = [];

    // each rows total, - fill overall column

    if (monthsRangeList && monthsRangeList.length > 0) {
      const startDate = monthsRangeList[0]?.startDate;
      const endDate = monthsRangeList[monthsRangeList.length - 1]?.endDate;

      // console.log("startDate,endDate from first if", startDate, endDate);

      const overallColumnObject = {};

      let pAndL = 0;

      // bills

      {
        // Kodumudi

        const totalBillsKodumudiForGivenMonthsRange = await Bill.sum(
          "quantity",
          {
            where: {
              branchId: 1,
              createdAt: {
                [Op.between]: [`${startDate} 00:00:00`, `${endDate} 23:59:59`],
              },
            },
          }
        );

        const totalBillsAdjustmentKodumudiForGivenMonthsRange =
          await Adjustment.sum("quantity", {
            where: {
              branchId: 1,
              date: {
                [Op.between]: [`${startDate}`, `${endDate}`],
              },
            },
          });

        const consolidatedTotalBillKodumudiForGivenMonthsRange =
          totalBillsKodumudiForGivenMonthsRange -
          totalBillsAdjustmentKodumudiForGivenMonthsRange;

        billsForKodumudi.push({
          Overall: consolidatedTotalBillKodumudiForGivenMonthsRange,
        });

        // Ganapathipalayam

        const totalBillsGanapathipalayamForGivenMonthsRange = await Bill.sum(
          "quantity",
          {
            where: {
              branchId: 2,
              createdAt: {
                [Op.between]: [`${startDate} 00:00:00`, `${endDate} 23:59:59`],
              },
            },
          }
        );

        const totalBillsAdjustmentGanapathipalayamForGivenMonthsRange =
          await Adjustment.sum("quantity", {
            where: {
              branchId: 2,
              date: {
                [Op.between]: [`${startDate}`, `${endDate}`],
              },
            },
          });

        const consolidatedTotalBillGanapathipalayamForGivenMonthsRange =
          totalBillsGanapathipalayamForGivenMonthsRange -
          totalBillsAdjustmentGanapathipalayamForGivenMonthsRange;

        billsForGanapathipalayam.push({
          Overall: consolidatedTotalBillGanapathipalayamForGivenMonthsRange,
        });

        // total, revenue

        totalBills.push({
          Overall:
            consolidatedTotalBillKodumudiForGivenMonthsRange +
            consolidatedTotalBillGanapathipalayamForGivenMonthsRange,
        });

        totalBillsRevenue.push({
          Overall:
            (consolidatedTotalBillKodumudiForGivenMonthsRange +
              consolidatedTotalBillGanapathipalayamForGivenMonthsRange) *
            20,
          isTitle: true,
        });

        const totalRevenue =
          (consolidatedTotalBillKodumudiForGivenMonthsRange +
            consolidatedTotalBillGanapathipalayamForGivenMonthsRange) *
          20;

        pAndL = pAndL + totalRevenue;
      }

      // appointments

      {
        // Modakurichi

        const totalAppointmentsModakurichiForGivenMonthsRange =
          await Appointment.count({
            where: {
              branchId: 3,
              campId: null,
              date: {
                [Op.between]: [`${startDate}`, `${endDate}`],
              },
            },
          });

        appointmentForModakurichi.push({
          Overall: totalAppointmentsModakurichiForGivenMonthsRange,
        });

        // Sivagiri

        const totalAppointmentsSivagiriForGivenMonthsRange =
          await Appointment.count({
            where: {
              branchId: 4,
              campId: null,
              date: {
                [Op.between]: [`${startDate}`, `${endDate}`],
              },
            },
          });

        appointmentForSivagiri.push({
          Overall: totalAppointmentsSivagiriForGivenMonthsRange,
        });

        // total, revenue

        totalAppointments.push({
          Overall:
            totalAppointmentsModakurichiForGivenMonthsRange +
            totalAppointmentsSivagiriForGivenMonthsRange,
        });

        totalAppointmentsRevenue.push({
          Overall:
            (totalAppointmentsModakurichiForGivenMonthsRange +
              totalAppointmentsSivagiriForGivenMonthsRange) *
            20,
          isTitle: true,
        });

        const totalRevenue =
          (totalAppointmentsModakurichiForGivenMonthsRange +
            totalAppointmentsSivagiriForGivenMonthsRange) *
          20;

        pAndL = pAndL + totalRevenue;
      }

      // expenses

      {
        // salary

        const salaryExpense = await Expense.sum("amount", {
          where: {
            categoryId: 1,
            date: {
              [Op.between]: [`${startDate}`, `${endDate}`],
            },
          },
        });

        salaryExpenses.push({
          Overall: salaryExpense,
        });

        // rent

        const rentExpense = await Expense.sum("amount", {
          where: {
            categoryId: 2,
            date: {
              [Op.between]: [`${startDate}`, `${endDate}`],
            },
          },
        });

        rentExpenses.push({
          Overall: rentExpense,
        });

        // internet

        const internetExpense = await Expense.sum("amount", {
          where: {
            categoryId: 3,
            date: {
              [Op.between]: [`${startDate}`, `${endDate}`],
            },
          },
        });

        internetExpenses.push({
          Overall: internetExpense,
        });

        // eb

        const ebExpense = await Expense.sum("amount", {
          where: {
            categoryId: 4,
            date: {
              [Op.between]: [`${startDate}`, `${endDate}`],
            },
          },
        });

        ebExpenses.push({
          Overall: ebExpense,
        });

        // fuel

        const fuelExpense = await Expense.sum("amount", {
          where: {
            categoryId: 5,
            date: {
              [Op.between]: [`${startDate}`, `${endDate}`],
            },
          },
        });

        fuelExpenses.push({
          Overall: fuelExpense,
        });

        // pettyCash

        const pettyCashExpense = await Expense.sum("amount", {
          where: {
            categoryId: 6,
            date: {
              [Op.between]: [`${startDate}`, `${endDate}`],
            },
          },
        });

        pettyCashExpenses.push({
          Overall: pettyCashExpense,
        });

        // unavagam

        const unavagamExpense = await Expense.sum("amount", {
          where: {
            categoryId: 7,
            date: {
              [Op.between]: [`${startDate}`, `${endDate}`],
            },
          },
        });

        unavagamExpenses.push({
          Overall: unavagamExpense,
        });

        // yathrai

        const yathraiExpense = await Expense.sum("amount", {
          where: {
            categoryId: 8,
            date: {
              [Op.between]: [`${startDate}`, `${endDate}`],
            },
          },
        });

        yathraiExpenses.push({
          Overall: yathraiExpense,
        });

        //  office

        const officeExpense = await Expense.sum("amount", {
          where: {
            categoryId: 9,
            date: {
              [Op.between]: [`${startDate}`, `${endDate}`],
            },
          },
        });

        officeExpenses.push({
          Overall: officeExpense,
        });

        //  other

        const otherExpense = await Expense.sum("amount", {
          where: {
            categoryId: 10,
            date: {
              [Op.between]: [`${startDate}`, `${endDate}`],
            },
          },
        });

        otherExpenses.push({
          Overall: otherExpense,
        });

        // total

        const total =
          salaryExpense +
          rentExpense +
          internetExpense +
          ebExpense +
          fuelExpense +
          pettyCashExpense +
          unavagamExpense +
          yathraiExpense +
          officeExpense +
          otherExpense;

        totalExpenses.push({ Overall: total, isTitle: true });

        pAndL = pAndL - total;
      }

      // donation

      {
        const totalDonations = await Donation.sum("amount", {
          where: {
            date: {
              [Op.between]: [`${startDate}`, `${endDate}`],
            },
          },
        });

        donations.push({ Overall: totalDonations, isTitle: true });

        pAndL = pAndL - totalDonations;
      }

      // pandl

      profitAndLoss.push({ Overall: pAndL, isTitle: true });
    }

    // fill each column like may-24, june-24.
    // pAndL variable is for pAndL row
    if (monthsRangeList && monthsRangeList.length > 0) {
      for (const month of monthsRangeList) {
        let headerName;

        if (fromMonth && toMonth) {
          // const selectedMonth = moment.utc(month?.startDate).format("YYYY-MM");

          headerName = monthsList[index];
        } else {
          const selectedDate = moment.utc(month?.startDate).format("DD");
          headerName = Number(selectedDate);
        }

        // console.log(
        //   "month,monthsRangeList",
        //   headerName,
        //   month,
        //   monthsRangeList
        // );

        console.log("headerName", headerName);

        let pAndL = 0;

        // bills

        // kodumudi

        {
          const totalBillsKodumudiForGivenMonth = await Bill.sum("quantity", {
            where: {
              branchId: 1,
              createdAt: {
                [Op.between]: [
                  `${month?.startDate} 00:00:00`,
                  `${month?.endDate} 23:59:59`,
                ],
              },
            },
          });

          const totalBillsAdjustmentKodumudiForGivenMonth =
            await Adjustment.sum("quantity", {
              where: {
                branchId: 1,
                date: {
                  [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
                },
              },
            });

          const consolidatedTotalBillsKodumudiForGivenMonth =
            totalBillsKodumudiForGivenMonth -
            totalBillsAdjustmentKodumudiForGivenMonth;

          billsForKodumudi.push({
            [headerName]: consolidatedTotalBillsKodumudiForGivenMonth,
          });

          // ganapathipalayam

          const totalBillsGanapathipalayamForGivenMonth = await Bill.sum(
            "quantity",
            {
              where: {
                branchId: 2,
                createdAt: {
                  [Op.between]: [
                    `${month?.startDate} 00:00:00`,
                    `${month?.endDate} 23:59:59`,
                  ],
                },
              },
            }
          );

          const totalBillsAdjustmentGanapathipalayamForGivenMonth =
            await Adjustment.sum("quantity", {
              where: {
                branchId: 2,
                date: {
                  [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
                },
              },
            });

          const consolidatedTotalBillsGanapathipalayamForGivenMonth =
            totalBillsGanapathipalayamForGivenMonth -
            totalBillsAdjustmentGanapathipalayamForGivenMonth;

          billsForGanapathipalayam.push({
            [headerName]: consolidatedTotalBillsGanapathipalayamForGivenMonth,
          });

          // total,revenue

          totalBills.push({
            [headerName]:
              consolidatedTotalBillsKodumudiForGivenMonth +
              consolidatedTotalBillsGanapathipalayamForGivenMonth,
          });

          totalBillsRevenue.push({
            [headerName]:
              (consolidatedTotalBillsKodumudiForGivenMonth +
                consolidatedTotalBillsGanapathipalayamForGivenMonth) *
              20,
            isTitle: true,
          });

          const totalRevenue =
            (consolidatedTotalBillsKodumudiForGivenMonth +
              consolidatedTotalBillsGanapathipalayamForGivenMonth) *
            20;

          pAndL = pAndL + totalRevenue;
        }
        // appointments

        {
          // Modakurichi

          const totalAppointmentsModakurichiForGivenMonth =
            await Appointment.count({
              where: {
                branchId: 3,
                campId: null,
                date: {
                  [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
                },
              },
            });

          appointmentForModakurichi.push({
            [headerName]: totalAppointmentsModakurichiForGivenMonth,
          });

          // Sivagiri

          const totalAppointmentsSivagiriForGivenMonth =
            await Appointment.count({
              where: {
                branchId: 4,
                campId: null,
                date: {
                  [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
                },
              },
            });

          appointmentForSivagiri.push({
            [headerName]: totalAppointmentsSivagiriForGivenMonth,
          });

          // total, revenue

          totalAppointments.push({
            [headerName]:
              totalAppointmentsModakurichiForGivenMonth +
              totalAppointmentsSivagiriForGivenMonth,
          });

          totalAppointmentsRevenue.push({
            [headerName]:
              (totalAppointmentsModakurichiForGivenMonth +
                totalAppointmentsSivagiriForGivenMonth) *
              20,
            isTitle: true,
          });

          const totalRevenue =
            (totalAppointmentsModakurichiForGivenMonth +
              totalAppointmentsSivagiriForGivenMonth) *
            20;

          pAndL = pAndL + totalRevenue;
        }

        // expenses

        {
          // salary

          const salaryExpenseForGivenMonth = await Expense.sum("amount", {
            where: {
              categoryId: 1,
              date: {
                [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
              },
            },
          });

          salaryExpenses.push({
            [headerName]: salaryExpenseForGivenMonth,
          });

          // rent

          const rentExpenseForGivenMonth = await Expense.sum("amount", {
            where: {
              categoryId: 2,
              date: {
                [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
              },
            },
          });

          rentExpenses.push({
            [headerName]: rentExpenseForGivenMonth,
          });

          // internet

          const internetExpenseForGivenMonth = await Expense.sum("amount", {
            where: {
              categoryId: 3,
              date: {
                [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
              },
            },
          });

          internetExpenses.push({
            [headerName]: internetExpenseForGivenMonth,
          });

          // eb

          const ebExpenseForGivenMonth = await Expense.sum("amount", {
            where: {
              categoryId: 4,
              date: {
                [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
              },
            },
          });

          ebExpenses.push({
            [headerName]: ebExpenseForGivenMonth,
          });

          // fuel

          const fuelExpenseForGivenMonth = await Expense.sum("amount", {
            where: {
              categoryId: 5,
              date: {
                [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
              },
            },
          });

          fuelExpenses.push({
            [headerName]: fuelExpenseForGivenMonth,
          });

          // pettyCash

          const pettyCashExpenseForGivenMonth = await Expense.sum("amount", {
            where: {
              categoryId: 6,
              date: {
                [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
              },
            },
          });

          pettyCashExpenses.push({
            [headerName]: pettyCashExpenseForGivenMonth,
          });

          // unavagam

          const unavagamExpenseForGivenMonth = await Expense.sum("amount", {
            where: {
              categoryId: 7,
              date: {
                [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
              },
            },
          });

          unavagamExpenses.push({
            [headerName]: unavagamExpenseForGivenMonth,
          });

          // yathrai

          const yathraiExpenseForGivenMonth = await Expense.sum("amount", {
            where: {
              categoryId: 8,
              date: {
                [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
              },
            },
          });

          yathraiExpenses.push({
            [headerName]: yathraiExpenseForGivenMonth,
          });

          //  office

          const officeExpenseForGivenMonth = await Expense.sum("amount", {
            where: {
              categoryId: 9,
              date: {
                [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
              },
            },
          });

          officeExpenses.push({
            [headerName]: officeExpenseForGivenMonth,
          });

          //  other

          const otherExpenseForGivenMonth = await Expense.sum("amount", {
            where: {
              categoryId: 10,
              date: {
                [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
              },
            },
          });

          otherExpenses.push({
            [headerName]: otherExpenseForGivenMonth,
          });

          // total

          // total, revenue

          const total =
            salaryExpenseForGivenMonth +
            rentExpenseForGivenMonth +
            internetExpenseForGivenMonth +
            ebExpenseForGivenMonth +
            fuelExpenseForGivenMonth +
            pettyCashExpenseForGivenMonth +
            unavagamExpenseForGivenMonth +
            yathraiExpenseForGivenMonth +
            officeExpenseForGivenMonth +
            otherExpenseForGivenMonth;

          totalExpenses.push({
            [headerName]: total,
            isTitle: true,
          });

          pAndL = pAndL - total;
        }

        // donation

        {
          const donationForGivenMonth = await Donation.sum("amount", {
            where: {
              date: {
                [Op.between]: [`${month?.startDate}`, `${month?.endDate}`],
              },
            },
          });

          donations.push({
            [headerName]: donationForGivenMonth,
            isTitle: true,
          });

          pAndL = pAndL - donationForGivenMonth;
        }

        // pandl

        profitAndLoss.push({ [headerName]: pAndL, isTitle: true });
        index = index + 1;
      }
    }

    // bills

    rows.push(billSectionTitle);
    // billsForKodumudi.filter((Items) => Items?.value !== null).length > 1 &&
    rows.push(billsForKodumudi);
    rows.push(billsForGanapathipalayam);
    rows.push(totalBills);
    rows.push(totalBillsRevenue);

    rows.push([]);

    // appointments

    rows.push(appointmentSectionTitle);
    rows.push(appointmentForModakurichi);
    rows.push(appointmentForSivagiri);
    rows.push(totalAppointments);
    rows.push(totalAppointmentsRevenue);

    rows.push([]);

    // expenses

    rows.push(expensesSectionTitle);
    rows.push(salaryExpenses);
    rows.push(rentExpenses);
    rows.push(internetExpenses);
    rows.push(ebExpenses);
    rows.push(fuelExpenses);
    rows.push(pettyCashExpenses);
    rows.push(unavagamExpenses);
    rows.push(yathraiExpenses);
    rows.push(officeExpenses);
    rows.push(otherExpenses);
    rows.push(totalExpenses);

    rows.push([]);

    // donation

    rows.push(donations);

    rows.push([]);

    // p&l

    rows.push(profitAndLoss);

    const excelExportRows = rows.reduce((acc, itemArray) => {
      // console.log("excelExportRows,acc,itemArray", acc, itemArray);
      const mergedObject = itemArray.reduce((obj, item) => {
        const { isTitle, ...rest } = item;
        return { ...obj, ...rest };
      }, {});

      // const sortedObject = Object.entries(mergedObject).reduce((acc, key) => {
      //   if (key in inputObject) {
      //     acc[key] = inputObject[key];
      //   }
      //   return acc;
      // }, {});

      acc.push(mergedObject);

      return acc;
    }, []);

    // const excelExportRows = rows
    //   .filter((itemArray) => itemArray.length > 0) // Filter out empty arrays
    //   .map((itemArray) => {
    //     // Create an empty object to hold the ordered properties
    //     const orderedObject = {};

    //     // Iterate over each item in the itemArray
    //     itemArray.forEach((item) => {
    //       // Exclude the 'isTitle' property and add the rest to orderedObject
    //       Object.keys(item).forEach((key) => {
    //         if (key !== "isTitle") {
    //           orderedObject[key] = item[key];
    //         }
    //       });
    //     });

    //     return orderedObject;
    //   });

    // const excelExportRows = rows.map((ele) =>
    //   ele.reduce((newObject, elem) => {
    //     Object.keys(elem).forEach((key) => {
    //       if (key !== "isTitle") {
    //         newObject[key] = elem[key];
    //       }
    //     });
    //     return newObject;
    //   }, {})
    // );

    return {
      tableHeaderCells: tableHeaderCells,
      rows: rows,
      excelExportRows: excelExportRows,
    };
  } catch (error) {
    console.log(
      "Error occurs while getting the Profit And Loss Summary:",
      error
    );
    throw error;
  }
};

function getMonthNames(fromMonth, toMonth) {
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "April",
    "May",
    "June",
    "July",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const [fromYear, fromMonthIndex] = fromMonth.split("-").map(Number);
  const [toYear, toMonthIndex] = toMonth.split("-").map(Number);

  const result = [];
  let currentYear = fromYear;
  let currentMonth = fromMonthIndex - 1; // convert to 0-based index

  while (
    currentYear < toYear ||
    (currentYear === toYear && currentMonth <= toMonthIndex - 1)
  ) {
    const monthName = monthNames[currentMonth];
    result.push(`${monthName.slice(0, 3)}-${String(currentYear).slice(-2)}`);

    currentMonth++;
    if (currentMonth === 12) {
      currentMonth = 0;
      currentYear++;
    }
  }

  return result;
}

function getMonthRange(fromMonth, toMonth) {
  const [fromYear, fromMonthIndex] = fromMonth.split("-").map(Number);
  const [toYear, toMonthIndex] = toMonth.split("-").map(Number);

  const result = [];
  let currentYear = fromYear;
  let currentMonth = fromMonthIndex;

  while (
    currentYear < toYear ||
    (currentYear === toYear && currentMonth <= toMonthIndex)
  ) {
    const formattedMonth =
      currentMonth < 10 ? `0${currentMonth}` : `${currentMonth}`;

    // Calculate the last day of the current month
    const endDate = new Date(currentYear, currentMonth, 0).getDate();

    result.push({
      startDate: `${currentYear}-${formattedMonth}-01`,
      endDate: `${currentYear}-${formattedMonth}-${
        endDate < 10 ? `0${endDate}` : endDate
      }`,
    });

    currentMonth++;
    if (currentMonth > 12) {
      currentMonth = 1;
      currentYear++;
    }
  }

  return result;
}

function getAllDatesInMonthForHeader(input) {
  const [year, month] = input.split("-").map(Number);
  const daysInMonth = new Date(year, month, 0).getDate(); // Get the last day of the given month

  const dates = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const formattedDay = day.toString().padStart(2, "0");
    dates.push(formattedDay);
  }

  return dates;
}

function getAllDatesInMonthForExcelHeader(input) {
  const [year, month] = input.split("-").map(Number);
  const daysInMonth = new Date(year, month, 0).getDate(); // Get the last day of the given month

  const dates = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const formattedDay = day.toString().padStart(2, "0");
    dates.push(Number(formattedDay));
  }

  return dates;
}

function getAllDatesInMonth(input) {
  const [year, month] = input.split("-").map(Number);
  const daysInMonth = new Date(year, month, 0).getDate(); // Get the last day of the given month

  const dates = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const formattedDay = day.toString().padStart(2, "0");
    const formattedMonth = month.toString().padStart(2, "0");
    dates.push({
      startDate: `${year}-${formattedMonth}-${formattedDay}`,
      endDate: `${year}-${formattedMonth}-${formattedDay}`,
    });
  }

  return dates;
}

// const input = "2024-02";
// const result = getAllDatesInMonth(input);
// const result2 = getAllDatesInMonthForHeader(input);

// console.log(result);
// console.log(result2);

module.exports = {
  getProfitAndLossSummary,
};
