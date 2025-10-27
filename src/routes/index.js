const express = require("express");
const auth = require("./auth");
const user = require("./users");
const address = require("./address");
const customer = require("./customer");
const bill = require("./bill");
const appointment = require("./appointment");
const medicalCamp = require("./medicalCamp");
const spiritualTour = require("./spiritualTour");
const master = require("./master");
const appConfiguration = require("./appConfiguration");
const fileUpload = require("./fileUpload");
const feedback = require("./feedback");
const donations = require("./donations");
const expenses = require("./expenses");
const adjustment = require("./adjustment");
const neetMaster = require("./neet/neetMaster");
const neetStudent = require("./neet/neetStudent");
const event = require("./event");
const profitAndLoss = require("./profitAndLoss");
const mainSender = require("./cronJob");

const { validateUser } = require("../middleware");

const app = express();

app.use("/auth", auth);
app.use("/address", validateUser, address);
app.use("/user", validateUser, user);
app.use("/customer", validateUser, customer);
app.use("/bill", validateUser, bill);
app.use("/appointment", validateUser, appointment);
app.use("/medical-camp", validateUser, medicalCamp);
app.use("/spiritual-tour", validateUser, spiritualTour);
app.use("/master", validateUser, master);
app.use("/app-configuration", validateUser, appConfiguration);
app.use("/file-upload", validateUser, fileUpload);
app.use("/feedback", validateUser, feedback);
app.use("/donation", validateUser, donations);
app.use("/expense", validateUser, expenses);
app.use("/adjustment", validateUser, adjustment);
app.use("/neet-master", validateUser, neetMaster);
app.use("/neet-student", validateUser, neetStudent);
app.use("/event", validateUser, event);
app.use("/profit-and-loss", validateUser, profitAndLoss);
app.use("/send-mail", mainSender);

module.exports = app;
