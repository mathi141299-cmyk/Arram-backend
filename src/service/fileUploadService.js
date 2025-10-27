const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");
const { createCustomer, updateCustomerById } = require("./customerService");
const { Op } = require("sequelize");
const { calculateBmi } = require("../util");
const moment = require("moment");
const { createCampMaster } = require("./medicalCampService");
const { createNeetMaster } = require("./Neet/neetMasterService");

const {
  User,
  Branch,
  Address,
  Area,
  City,
  Bill,
  Customer,
  Appointment,
  CampMaster,
  SpiritualTour,
  TourPilgrim,
  Consultant,
  Reason,
  Section,
  Permission,
  DepartmentMaster,
  Taluk,
  Village,
  Feedback,
  Donation,
  Expense,
  Adjustment,
  ExpensesCategoryMaster,
  SourceMaster,
  UnAccountedData,
  NeetMaster,
  NeetStudent,
  Event,
  EventMaster,
  EventParticipant,
} = require("../config/db")?.models;

const getFileDataByPath = async (filepath) => {
  try {
    const filePath = path.join(__dirname, filepath);

    // Read the file
    const buffer = fs.readFileSync(filePath);

    // Parse the file
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils
      .sheet_to_json(worksheet, { header: 1, raw: false })
      ?.filter((row) => row.length > 0);

    if (jsonData.length === 0) {
      throw new Error("Please fill the details in the sheet");
    }

    const [headers, ...rows] = jsonData;

    if (headers.length === 0) {
      throw new Error("No headers found in the sheet");
    }

    const data = rows.map((row) => {
      const newRow = {};
      headers.forEach((columnName, index) => {
        newRow[columnName?.toLowerCase()] = row[index];
      });
      return newRow;
    });
    return data;
  } catch (error) {
    console.log("Error while getting the file data:", error);
    throw error;
  }
};

const updateAppointmentDetailsByFile = async () => {
  try {
    const data = await getFileDataByPath(
      "../uploadFiles/Appointment_Template.xlsx"
    );
    // Fetch necessary data in parallel
    const [reasons, villages, consultants, branches] = await Promise.all([
      Reason.findAll({}),
      Village.findAll({
        include: [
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
      }),
      Consultant.findAll({}),
      Branch.findAll({}),
    ]);

    for (const ele of data) {
      const village = villages.find(
        (village) => village.name === ele.panchayat
      );

      const reason = reasons.find((reason) => reason.name === ele.reason);
      const consultant = consultants.find(
        (consultant) => consultant.name === ele.consultant
      );
      const branch = branches.find((branch) => branch.name === ele.branch);

      const customerData = {
        name: ele.name,
        mobile: ele?.mobile?.toString(),
        aadhaarNo: ele.aadhaar_no,
        dob: ele.dob
          ? moment(ele.dob, "DD-MM-YYYY").format("YYYY-MM-DD")
          : null,
        age: ele.age,
        gender: ele.gender,
        address: {
          address: ele.address,
          pinCode: ele.pin_code,
          villageId: village ? village?.id : null,
          areaId: village ? village?.area?.id : null,
          talukId: village ? village?.area?.taluk?.id : null,
          cityId: village ? village?.area?.city?.id : null,
        },
      };

      let customerId;
      const customer = await Customer.findOne({
        where: {
          [Op.and]: [
            { name: customerData.name },
            { mobile: customerData.mobile },
          ],
        },
      });

      if (customer && customer.id) {
        customerData.address.id = customer.addressId;
        await updateCustomerById(customer.id, customerData, 1);
        customerId = customer.id;
      } else {
        const newCustomer = await createCustomer(
          customerData,
          branch ? branch.id : null,
          1
        );
        customerId = newCustomer.id;
      }

      const branchId = branch ? branch.id : null;

      const tokenNumber = await getAppointmentToken(
        ele["appointment_date"],
        branchId
      );

      await Appointment.create({
        customerId,
        reasonId: reason ? reason.id : null,
        consultantId: consultant ? consultant.id : null,
        bp: ele.bp,
        branchId: branch ? branch.id : null,
        weight: ele.weight,
        height: ele.height,
        bmi: calculateBmi(ele.height, ele.weight),
        temperature: ele.temperature,
        date: ele.appointment_date
          ? moment(ele.appointment_date, "DD-MM-YYYY").format("YYYY-MM-DD")
          : null,
        tokenNo: tokenNumber,
        consultationFee: ele.consultation_fee,
        type: ele["feedback type"],
        text: ele["feedback content"],
        createdBy: 1,
        updatedBy: 1,
      });
    }
  } catch (error) {
    console.log("Error while updating appointment details by file:", error);
    throw error;
  }
};

const getBillToken = async (date, branchId) => {
  try {
    const convertedDateStr = moment(date, "DD/MM/YYYY").format("YYYY-MM-DD");

    const lastBill = await Bill.findOne({
      where: {
        createdAt: {
          [Op.between]: [
            `${convertedDateStr} 00:00:00`,
            `${convertedDateStr} 23:59:59.999`,
          ],
        },
        tokenNo: { [Op.ne]: null },
        branchId: branchId,
      },
      order: [["id", "DESC"]], // Order by createdAt in descending order to get the last bill
    });

    if (lastBill && lastBill.tokenNo) {
      return lastBill.tokenNo + 1;
    }

    return 1;
  } catch (error) {
    console.log("Error while getting bill token:", error);
    throw error;
  }
};

const getAppointmentToken = async (date, branchId) => {
  try {
    const convertedDateStr = moment(date, "DD/MM/YYYY").format("YYYY-MM-DD");

    const lastBill = await Appointment.findOne({
      where: {
        date: {
          [Op.between]: [
            `${convertedDateStr} 00:00:00`,
            `${convertedDateStr} 23:59:59.999`,
          ],
        },
        tokenNo: { [Op.ne]: null },
        campId: null,
        branchId: branchId,
      },
      order: [["id", "DESC"]], // Order by createdAt in descending order to get the last bill
    });

    if (lastBill && lastBill.tokenNo) {
      return lastBill.tokenNo + 1;
    }

    return 1;
  } catch (error) {
    console.log("Error while getting bill token:", error);
    throw error;
  }
};

const calculateNetAmount = (quantity, price) => {
  if (quantity && price) {
    return quantity * price;
  }
  return 0;
};

const updateBillDetailsByFile = async () => {
  try {
    const data = await getFileDataByPath(
      "../uploadFiles/Restaurant_Template.xlsx"
    );

    const [villages, branches] = await Promise.all([
      Village.findAll({
        include: [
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
      }),
      Branch.findAll({}),
    ]);

    for (const ele of data) {
      const village = villages.find(
        (village) => village.name === ele.panchayat
      );
      const branch = branches.find((branch) => branch.name === ele.branch);

      const customerData = {
        name: ele.name,
        mobile: ele?.mobile?.toString(),
        aadhaarNo: ele["aadhaar no"],
        dob: ele.dob
          ? moment(ele.dob, "DD-MM-YYYY").format("YYYY-MM-DD")
          : null,
        age: ele.age,
        gender: ele.gender,
        address: {
          address: ele.address,
          pinCode: ele.pincode,
          villageId: village ? village?.id : null,
          areaId: village ? village?.area?.id : null,
          talukId: village ? village?.area?.taluk?.id : null,
          cityId: village ? village?.area?.city?.id : null,
        },
      };

      let customerId;
      const customer = await Customer.findOne({
        where: {
          [Op.and]: [
            { name: customerData.name },
            { mobile: customerData.mobile },
          ],
        },
      });

      if (customer && customer.id) {
        customerData.address.id = customer.addressId;
        await updateCustomerById(customer.id, customerData, 1);
        customerId = customer.id;
      } else {
        const newCustomer = await createCustomer(
          customerData,
          branch ? branch.id : null,
          1
        );
        customerId = newCustomer.id;
      }

      const billData = {
        quantity: ele.quantity,
        price: ele.price,
        amount: calculateNetAmount(ele.quantity, ele.price),
        customerId,
        branchId: branch ? branch.id : null,
        userId: 1,
        createdBy: 1,
        updatedBy: 1,
        createdAt: moment(ele["bill date"], "DD/MM/YYYY").toDate(),
        updatedAt: moment(ele["bill date"], "DD/MM/YYYY").toDate(),
      };

      billData.tokenNo = ele["token no"]
        ? ele["token no"]
        : await getBillToken(ele["bill date"], billData.branchId);
      await Bill.create(billData);
    }
  } catch (error) {
    console.log("Error while updating bill details by file:", error);
    throw error;
  }
};

const updateMedicalCampDetailsByFile = async () => {
  try {
    const data = await getFileDataByPath(
      "../uploadFiles/Medical_Camp_Template.xlsx"
    );
    const [reasons, villages, consultants, branches, departments] =
      await Promise.all([
        Reason.findAll({}),
        Village.findAll({
          include: [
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
        }),
        Consultant.findAll({}),
        Branch.findAll({}),
        DepartmentMaster.findAll({}),
      ]);
    for (const ele of data) {
      const village = villages.find(
        (village) => village.name === ele.panchayat
      );

      const reason = reasons.find((reason) => reason.name === ele.reason);
      const consultant = consultants.find(
        (consultant) => consultant.name === ele.consultant
      );
      const branch = branches.find((branch) => branch.name === ele.branch);
      const department = departments.find(
        (department) => department.name === ele.department
      );
      const type = departments.find((type) => type.name === ele.type);

      const medicalCampData = {
        date: ele.date
          ? moment(ele.date, "DD-MM-YYYY").format("YYYY-MM-DD")
          : null,
        location: ele.location,
        createdBy: 1,
        updatedBy: 1,
        // department_id: department ? department.id : null,
        type_id: type ? type.id : null,
      };

      let medicalCampId;

      const medicalCamp = await CampMaster.findOne({
        where: {
          [Op.and]: [
            {
              // department_id: department.id,
              type_id: type ? type.id : null,
            },
            { date: moment(ele.date, "DD-MM-YYYY").format("YYYY-MM-DD") },
            { location: ele.location },
          ],
        },
      });

      if (medicalCamp && medicalCamp.id) {
        medicalCampId = medicalCamp.id;
      } else {
        const newMedicalCamp = await createCampMaster(medicalCampData, 1);
        medicalCampId = newMedicalCamp.id;
      }

      const customerData = {
        name: ele["customer name"],
        mobile: ele?.mobile?.toString(),
        aadhaarNo: ele["aadhaar no"],
        dob: ele.dob
          ? moment(ele.dob, "DD-MM-YYYY").format("YYYY-MM-DD")
          : null,
        age: ele.age,
        gender: ele.gender,
        address: {
          address: ele.address,
          pinCode: ele.pincode,
          villageId: village ? village?.id : null,
          areaId: village ? village?.area?.id : null,
          talukId: village ? village?.area?.taluk?.id : null,
          cityId: village ? village?.area?.city?.id : null,
        },
      };

      let customerId;

      const customer = await Customer.findOne({
        where: {
          [Op.and]: [
            { name: customerData.name },
            { mobile: customerData.mobile },
          ],
        },
      });

      if (customer && customer.id) {
        customerData.address.id = customer.addressId;
        await updateCustomerById(customer.id, customerData, 1);
        customerId = customer.id;
      } else {
        const newCustomer = await createCustomer(customerData, 1, 1);
        customerId = newCustomer.id;
      }

      let tokenNo = 1;
      const prevAppointment = await Appointment.findOne({
        where: {
          date: moment(ele["appointment date"], "DD-MM-YYYY").format(
            "YYYY-MM-DD"
          ),
          campId: medicalCampId,
          // branchId: branch.id,
        },
        order: [["createdAt", "DESC"]],
      });

      if (prevAppointment) {
        tokenNo = prevAppointment.tokenNo + 1;
      }

      // const isPatientAlreadyHaveAppointmentForThisMedicalCampDate =
      //   await Appointment.findOne({
      //     where: {
      //       date: moment(ele["appointment date"], "DD-MM-YYYY").format(
      //         "YYYY-MM-DD"
      //       ),
      //       campId: medicalCampId,
      //       customerId: customerId,
      //     },
      //     order: [["createdAt", "DESC"]],
      //   });

      await Appointment.create({
        customerId,
        campId: medicalCampId,
        reasonId: reason ? reason.id : null,
        consultantId: consultant ? consultant.id : null,
        bp: ele.bp,
        branchId: 1,
        weight: ele.weight,
        height: ele.height,
        bmi: calculateBmi(ele.height, ele.weight),
        temperature: ele.temperature,
        date: ele["appointment date"]
          ? moment(ele["appointment date"], "DD-MM-YYYY").format("YYYY-MM-DD")
          : null,
        tokenNo,
        department_id: department ? department.id : null,
        consultationFee: ele["consultation fee"],
        type: ele["feedback type"],
        text: ele["feedback content"],
        createdBy: 1,
        updatedBy: 1,
      });
    }
  } catch (error) {
    console.log("Error while updating medical camp details by file:", error);
    throw error;
  }
};

const updateSpiritualTOurDetailsByFile = async () => {
  try {
    const data = await getFileDataByPath(
      "../uploadFiles/Spiritual_Tour_Template.xlsx"
    );

    const [villages, areas] = await Promise.all([
      Village.findAll({
        include: [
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
      }),
      Area.findAll(),
    ]);
    for (const ele of data) {
      const village = villages.find(
        (village) => village.name === ele["pilgrim habitation"]
      );

      const areaId = areas.find((area) => area.name === ele["panchayat"]);

      const spiritualTourData = {
        name: ele["tour name"],
        noOfSeats: ele["no of seats"],
        date: ele.date
          ? moment(ele.date, "DD-MM-YYYY").format("YYYY-MM-DD")
          : null,
        organizerName: ele["organizer name"],
        contactNumber: ele["organizer contact number"],
        areaId: areaId?.id,
        location: ele.destination,
        createdBy: 1,
        updatedBy: 1,
      };

      const spiritualTour = await SpiritualTour.findOne({
        where: {
          [Op.and]: [
            { name: spiritualTourData.name },
            { location: spiritualTourData.location },
            { date: spiritualTourData.date },
          ],
        },
      });

      let spiritualTourId;
      if (spiritualTour && spiritualTour.id) {
        spiritualTourId = spiritualTour.id;
        await SpiritualTour.update(spiritualTourData, {
          where: { id: spiritualTour.id },
        });
      } else {
        const newSpiritualTour = await SpiritualTour.create(spiritualTourData);
        spiritualTourId = newSpiritualTour.id;
      }

      const customerData = {
        name: ele["pilgrim name"],
        mobile: ele["pilgrim mobile"],
        aadhaarNo: ele["pilgrim aadhaar no"],
        address: {
          villageId: village ? village?.id : null,
          areaId: village ? village?.area?.id : null,
          talukId: village ? village?.area?.taluk?.id : null,
          cityId: village ? village?.area?.city?.id : null,
        },
      };

      let customerId;
      const customer = await Customer.findOne({
        where: {
          [Op.and]: [
            { name: customerData.name },
            { mobile: customerData.mobile },
          ],
        },
      });

      if (customer && customer.id) {
        customerData.address.id = customer.addressId;
        await updateCustomerById(customer.id, customerData, 1);
        customerId = customer.id;
      } else {
        const newCustomer = await createCustomer(customerData, 1, 1);
        customerId = newCustomer.id;
      }

      const tourPilgrimData = {
        customerId,
        spiritualTourId,
        createdBy: 1,
        updatedBy: 1,
      };

      const tourPilgrim = await TourPilgrim.findOne({
        where: { [Op.and]: [{ customerId, spiritualTourId }] },
      });

      if (tourPilgrim && tourPilgrim.id) {
        await TourPilgrim.update(tourPilgrimData, {
          where: { id: tourPilgrim.id },
        });
      } else {
        await TourPilgrim.create(tourPilgrimData);
      }
    }
  } catch (error) {
    console.log("Error while updating spiritual tour details by file:", error);
    throw error;
  }
};

const uploadNeetDetailsByFile = async () => {
  try {
    const data = await getFileDataByPath("../uploadFiles/Neet_Template.xlsx");

    const [villages] = await Promise.all([
      Village.findAll({
        include: [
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
      }),
    ]);

    for (const ele of data) {
      const village = villages.find(
        (village) => village.name === ele.panchayat
      );

      let neetMasterId;

      const neetMasterData = {
        date: moment(ele?.date, "DD-MM-YYYY").format("YYYY-MM-DD"),
        name: ele?.name,
        location: ele?.location,
      };

      // const neetMaster = await createNeetMaster(neetMasterData);

      // neetMasterId = neetMaster.id;

      const isNeetMasterExist = await NeetMaster.findOne({
        where: {
          date: neetMasterData.date,
          name: neetMasterData.name,
          location: neetMasterData.location,
        },
      });

      if (isNeetMasterExist && isNeetMasterExist?.id) {
        const neetMaster = await NeetMaster.update(
          { ...neetMasterData, updatedBy: 1 },
          {
            where: { id: isNeetMasterExist.id },
          }
        );
        neetMasterId = isNeetMasterExist.id;
      } else {
        const neetMaster = await NeetMaster.create({
          ...neetMasterData,
          createdBy: 1,
        });
        neetMasterId = neetMaster.id;
      }

      const data = {
        customerData: {
          mobile: ele["primary contact number"],
          name: ele["student name"],
          dob: ele?.dob ? moment(ele?.dob, "DD-MM-YYYY").format("YYYY-MM-DD") : null,
          gender: ele?.gender,
          aadhaarNo: ele["aadhaar number"],
          address: {
            id: null,
            address: ele?.address,
            villageId: village ? village?.id : null,
            areaId: village ? village?.area?.id : null,
            talukId: village ? village?.area?.taluk?.id : null,
            cityId: village ? village?.area?.city?.id : null,
          },
        },
        studentData: {
          customerId: null,
          neetMasterId: neetMasterId,
          registrationNumber: ele["registration number"],
          mobileNumber: ele["secondary contact number"],
          schoolName: ele["school name"],
          schoolLocation: ele["school location"],
          schoolType: ele["school type"],
          medium: ele?.medium,
          sslcMark: ele["SSLC mark "],
          neetApplicationNumber: ele["neet application number"],
          reference: ele?.reference,
        },
      };

      let customerData = data?.customerData;
      let studentData = data?.studentData;

      const customer = await Customer.findOne({
        where: { name: customerData.name, mobile: customerData.mobile },
      });

      if (customer && customer.id) {
        customerData.address.id = customer.addressId;
        await updateCustomerById(customer.id, customerData, 1);
        studentData.customerId = customer.id;
      } else {
        const newCustomer = await createCustomer(customerData, 1, 1);
        studentData.customerId = newCustomer.id;
      }

      const existingNeetStudent = await NeetStudent.findOne({
        where: {
          neetMasterId: neetMasterId,
          customerId: studentData.customerId,
        },
      });

      if (existingNeetStudent && existingNeetStudent.id) {
        const neetStudent = await NeetStudent.update(
          { ...studentData, updatedBy: 1 },
          {
            where: { id: existingNeetStudent?.id },
          }
        );
      } else {
        const newNeetStudent = await NeetStudent.create({
          ...studentData,
          createdBy: 1,
        });
      }
    }
  } catch (error) {
    console.log("Error while updating neet details by file:", error);
    throw error;
  }
};

const uploadWomenWelfareDetailsByFile = async () => {
  try {
    const data = await getFileDataByPath(
      "../uploadFiles/Women_Welfare_Template.xlsx"
    );

    const [villages] = await Promise.all([
      Village.findAll({
        include: [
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
      }),
    ]);

    for (const ele of data) {
      const village = villages.find(
        (village) => village.name === ele["participant habitation"]
      );

      let eventId;

      const eventData = {
        date: moment(ele?.date, "DD-MM-YYYY").format("YYYY-MM-DD"),
        name: ele?.name,
        location: ele?.location,
        eventMasterId: 1,
      };

      const isEventExist = await Event.findOne({
        where: {
          ...eventData,
        },
      });

      if (isEventExist && isEventExist?.id) {
        const event = await Event.update(
          { ...eventData, updatedBy: 1 },
          {
            where: { id: isEventExist.id },
          }
        );
        eventId = isEventExist.id;
      } else {
        const event = await Event.create({
          ...eventData,
          createdBy: 1,
        });
        eventId = event.id;
      }

      let customerData = {
        name: ele["participant name"],
        mobile: ele["participant mobile"],
        aadhaarNo: ele["participant aadhaar number"],
        dob: ele["participant dob"]
          ? moment(ele["participant dob"], ["DD-MM-YYYY", "DD/MM/YYYY"]).format(
              "YYYY-MM-DD"
            )
          : null,
        address: {
          id: null,
          address: ele["participant address"],
          villageId: village ? village?.id : null,
          areaId: village ? village?.area?.id : null,
          talukId: village ? village?.area?.taluk?.id : null,
          cityId: village ? village?.area?.city?.id : null,
        },
      };

      let participantEmail = ele["participant email"];
      let customerId = null;

      const customer = await Customer.findOne({
        where: { name: customerData.name, mobile: customerData.mobile },
      });

      if (customer && customer.id) {
        customerData.address.id = customer.addressId;
        await updateCustomerById(customer.id, customerData, 1);
        customerId = customer.id;
      } else {
        const newCustomer = await createCustomer(customerData, 1, 1);
        customerId = newCustomer.id;
      }

      const existingEventParticipant = await EventParticipant.findOne({
        where: {
          eventId: eventId,
          customerId: customerId,
        },
      });

      if (existingEventParticipant && existingEventParticipant.id) {
        const participant = await EventParticipant.update(
          { eventId, customerId, email: participantEmail, updatedBy: 1 },
          {
            where: { id: existingEventParticipant?.id },
          }
        );
      } else {
        const participant = await EventParticipant.create({
          eventId,
          customerId,
          email: participantEmail,
          createdBy: 1,
        });
      }
    }
  } catch (error) {
    console.log("Error while updating Women Welfare details by file:", error);
    throw error;
  }
};

const uploadFarmersTrainingDetailsByFile = async () => {
  try {
    const data = await getFileDataByPath(
      "../uploadFiles/Formers_Training_Template.xlsx"
    );

    const [villages] = await Promise.all([
      Village.findAll({
        include: [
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
      }),
    ]);

    for (const ele of data) {
      const village = villages.find(
        (village) => village.name === ele["participant habitation"]
      );

      let eventId;

      const eventData = {
        date: moment(ele?.date, ["DD-MM-YYYY", "DD/MM/YYYY"]).format(
          "YYYY-MM-DD"
        ),
        name: ele?.name,
        location: ele?.location,
        eventMasterId: 2,
      };

      const isEventExist = await Event.findOne({
        where: {
          ...eventData,
        },
      });

      if (isEventExist && isEventExist?.id) {
        const event = await Event.update(
          { ...eventData, updatedBy: 1 },
          {
            where: { id: isEventExist.id },
          }
        );
        eventId = isEventExist.id;
      } else {
        const event = await Event.create({
          ...eventData,
          createdBy: 1,
        });
        eventId = event.id;
      }

      let customerData = {
        name: ele["participant name"],
        mobile: ele["participant mobile"],
        aadhaarNo: ele["participant aadhaar number"],
        dob: ele["participant dob"]
          ? moment(ele["participant dob"], ["DD-MM-YYYY", "DD/MM/YYYY"]).format(
              "YYYY-MM-DD"
            )
          : null,
        address: {
          id: null,
          address: ele["participant address"],
          villageId: village ? village?.id : null,
          areaId: village ? village?.area?.id : null,
          talukId: village ? village?.area?.taluk?.id : null,
          cityId: village ? village?.area?.city?.id : null,
        },
      };

      let customerId = null;

      const customer = await Customer.findOne({
        where: { name: customerData.name, mobile: customerData.mobile },
      });

      if (customer && customer.id) {
        customerData.address.id = customer.addressId;
        await updateCustomerById(customer.id, customerData, 1);
        customerId = customer.id;
      } else {
        const newCustomer = await createCustomer(customerData, 1, 1);
        customerId = newCustomer.id;
      }

      const existingEventParticipant = await EventParticipant.findOne({
        where: {
          eventId: eventId,
          customerId: customerId,
        },
      });

      if (existingEventParticipant && existingEventParticipant.id) {
        const participant = await EventParticipant.update(
          { eventId, customerId, updatedBy: 1 },
          {
            where: { id: existingEventParticipant?.id },
          }
        );
      } else {
        const participant = await EventParticipant.create({
          eventId,
          customerId,
          createdBy: 1,
        });
      }
    }
  } catch (error) {
    console.log("Error while updating Women Welfare details by file:", error);
    throw error;
  }
};

module.exports = {
  updateAppointmentDetailsByFile,
  updateBillDetailsByFile,
  updateMedicalCampDetailsByFile,
  updateSpiritualTOurDetailsByFile,
  uploadNeetDetailsByFile,
  uploadWomenWelfareDetailsByFile,
  uploadFarmersTrainingDetailsByFile,
};
