const bcrypt = require("bcrypt");
const { Op } = require("sequelize");

const hashText = async (text) =>
  new Promise((resolve, reject) => {
    if (text) {
      const saltRounds = 10;
      bcrypt.genSalt(saltRounds, (err, salt) => {
        if (err) return reject();
        return bcrypt.hash(text, salt, (err2, hash) => {
          if (err2) return reject();
          return resolve(hash);
        });
      });
    } else {
      reject();
    }
  });

const getPagination = (page, size) => {
  if (page && size) {
    const limit = size ? size : 10;
    const offset = page ? (page - 1) * limit : 0;
    return { limit, offset };
  }

  return {};
};

const getFormedFilters = (filters) => {
  const keys = Object.keys(filters);
  if (keys.length > 0) {
    let formedFilters = {};
    keys.forEach((key) => {
      if (filters[key]) {
        formedFilters[key] = {
          [Op.iLike]: `%${filters[key]}%`,
        };
      }
    });

    return formedFilters;
  }

  return {};
};

const calculateBmi = (height, weight) => {
  if (height !== "0" && weight !== "0") {
    const heightInMeters = Number(height) / 100;
    const bmiValue = (
      Number(weight) /
      (heightInMeters * heightInMeters)
    ).toFixed(2);

    return bmiValue;
  }

  return "0";
};

const adminIds = [1, 10, 11];

module.exports = {
  hashText,
  getPagination,
  getFormedFilters,
  calculateBmi,
  adminIds,
};
