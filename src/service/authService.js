const { Op } = require("sequelize");
const { User, Branch } = require("../config/db")?.models;
const bcrypt = require("bcrypt");
const {
  generateUserTokens,
  verifyToken,
  createToken,
} = require("./jwtService");

const loginCheck = async (data) => {
  try {
    const { userName, password } = data;

    if (!userName || !password) {
      throw new Error("user name or password field is missing");
    }

    const user = await User.findOne({
      where: {
        [Op.or]: [{ userName }, { mobile: userName }],
      },
      include: [
        {
          model: Branch,
          as: "branch",
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
        },
      ],
    });
    if (!user) {
      throw Error("User does not exist");
    }
    const isValid = await bcrypt.compare(password, user.password);
    if (isValid) {
      const tokens = generateUserTokens({
        userName: user.userName,
        branch: user.branch?.name,
        userId: user?.id,
        branchId: user?.branch_id,
      });
      return tokens;
    }
    throw Error("invalid username or password");
  } catch (error) {
    console.log("Error while checking the login credentials:", error);
    throw error;
  }
};

const generateUserTokenByRefreshToken = async (refresh_token) => {
  try {
    const payload = await verifyToken(refresh_token, "refresh_token");
  

    const user = await User.findOne({
      where: { userName: payload.userName },
      include: [
        {
          model: Branch,
          as: "branch",
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
        },
      ],
    });

    if (user) {
      const data = {
        userName: user?.userName,
        branch: user?.branch?.name,
        userId: user?.id,
        branchId: user?.branch_id,
      };
      const access_token = await createToken(data);
      const refresh_token = await createToken(data, "refresh_token");
   

      return { access_token, refresh_token };
    }
  } catch (error) {
    console.log(
      "Error while generating the user token by refresh token:",
      error
    );
    throw error;
  }
};
module.exports = {
  loginCheck,
  generateUserTokenByRefreshToken,
};
