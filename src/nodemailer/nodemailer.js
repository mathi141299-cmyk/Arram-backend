const nodemailer = require("nodemailer");

function sendMail(mailList, htmlContent) {
  let mailTransporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "techbumbles@gmail.com",
      pass: "fela xwmi ckpx mmdr",
    },
  });

  let mailDetails = {
    from: "techbumbles@gmail.com",
    to: mailList,
    subject: "Arram Daily Report",
    text: "Arram Daily Report",
    html: htmlContent,
  };

  mailTransporter.sendMail(mailDetails, function (err, data) {
    if (err) {
      console.log(err);
    } else {
      console.log("Email sent successfully");
    }
  });
}

module.exports = {
  sendMail,
};
