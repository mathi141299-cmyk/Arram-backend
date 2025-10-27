const { Sequelize } = require("sequelize");
const fs = require("fs");
const path = require("path");

require("dotenv").config();

function getModels() {
  let models = {};

  const modelPath = path.join(__dirname, "..", "models");
  fs.readdirSync(modelPath)
    .filter((file) => {
      return file.endsWith(".js");
    })
    .forEach((file) => {
      var model = require(path.join(modelPath, file))(
        sequelize,
        Sequelize.DataTypes
      );
      console.log(`found model : ${file}`);
      models[model.name] = model;
    });
  return models;
}

const sequelize = new Sequelize({
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  dialect: "postgres",
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  models: [`${__dirname}/src/models`],
  logging: false,
  define: {
    timestamps: true,
  },
  pool: {
    max: 9,
    min: 0,
    idle: 120000,
  },
});

const models = getModels();

sequelize
  // .authenticate()
  .sync({ alter: true })
  .then(() => {
    console.log("DB connected");
  })
  .catch((err) => {
    console.log("DB not connected");
    console.log(err);
  });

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
} = models;

User.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });
Appointment.belongsTo(Customer, {
  foreignKey: "customer_id",
  as: "customer",
});
Appointment.belongsTo(CampMaster, {
  foreignKey: "camp_id",
  as: "camp",
});
Appointment.belongsTo(Reason, { foreignKey: "reason_id", as: "reason" });
Appointment.belongsTo(Consultant, {
  foreignKey: "consultant_id",
  as: "consultant",
});
User.belongsTo(Address, { foreignKey: "address_id", as: "address" });
Bill.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });
Appointment.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });
Customer.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });
SpiritualTour.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });
Customer.belongsTo(Address, { foreignKey: "address_id", as: "address" });
Address.belongsTo(Village, { foreignKey: "village_id", as: "village" });
Address.belongsTo(Area, { foreignKey: "area_id", as: "area" });
Address.belongsTo(Taluk, { foreignKey: "taluk_id", as: "taluk" });
Address.belongsTo(City, { foreignKey: "city_id", as: "city" });
Area.belongsTo(Taluk, { foreignKey: "taluk_id", as: "taluk" });
Area.belongsTo(City, { foreignKey: "city_id", as: "city" });
Village.belongsTo(Area, { foreignKey: "area_id", as: "area" });
Bill.belongsTo(User, { foreignKey: "user_id", as: "user" });
Bill.belongsTo(Customer, { foreignKey: "customer_id", as: "customer" });

CampMaster.belongsTo(DepartmentMaster, { foreignKey: "type_id", as: "type" });

TourPilgrim.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });

Customer.hasMany(TourPilgrim, {
  foreignKey: "customer_id",
  as: "tourPilgrimDetail",
});
TourPilgrim.belongsTo(Customer, { foreignKey: "customer_id", as: "customer" });

SpiritualTour.belongsTo(Area, { foreignKey: "area_id", as: "area" });
SpiritualTour.hasMany(TourPilgrim, {
  foreignKey: "spiritual_tour_id",
  as: "tourPilgrimDetail",
});
TourPilgrim.belongsTo(SpiritualTour, {
  foreignKey: "spiritual_tour_id",
  as: "spiritualTour",
});

Permission.belongsTo(Section, { foreignKey: "section_id", as: "section" });

Customer.hasMany(Feedback, { foreignKey: "customer_id", as: "feedbackDetail" });

Feedback.belongsTo(Customer, {
  foreignKey: "customer_id",
  as: "customer",
});

Bill.hasMany(Feedback, {
  foreignKey: "record_id",
  as: "feedbackDetail",
});

Feedback.belongsTo(Bill, {
  foreignKey: "record_id",
  as: "bill",
});

Appointment.hasMany(Feedback, {
  foreignKey: "record_id",
  as: "feedbackDetail",
});

Feedback.belongsTo(Appointment, {
  foreignKey: "record_id",
  as: "appointment",
});

TourPilgrim.hasMany(Feedback, {
  foreignKey: "record_id",
  as: "feedbackDetail",
});

Feedback.belongsTo(TourPilgrim, {
  foreignKey: "record_id",
  as: "tourPilgrim",
});

Donation.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });
Donation.belongsTo(SourceMaster, { foreignKey: "source_id", as: "source" });

Expense.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });
Expense.belongsTo(SourceMaster, { foreignKey: "source_id", as: "source" });
Expense.belongsTo(ExpensesCategoryMaster, {
  foreignKey: "category_id",
  as: "category",
});

Adjustment.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });
UnAccountedData.belongsTo(Branch, { foreignKey: "branch_id", as: "branch" });

Appointment.belongsTo(DepartmentMaster, {
  foreignKey: "department_id",
  as: "department",
});

NeetStudent.belongsTo(NeetMaster, {
  foreignKey: "neet_master_id",
  as: "neetMaster",
});

NeetStudent.belongsTo(Customer, {
  foreignKey: "customer_id",
  as: "customer",
});

Event.belongsTo(EventMaster, {
  foreignKey: "event_master_id",
  as: "eventMaster",
});

Event.hasMany(EventParticipant, {
  foreignKey: "event_id",
  as: "eventParticipants",
});

EventParticipant.belongsTo(Event, {
  foreignKey: "event_id",
  as: "eventMaster",
});

EventParticipant.belongsTo(Customer, {
  foreignKey: "customer_id",
  as: "customer",
});

sequelize.models = models;
module.exports = sequelize;
