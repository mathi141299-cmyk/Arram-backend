const { authService } = require("../service");

const login = async (req, res) => {
  try {
    const data = req.body;
    const user = await authService.loginCheck(data);
    return res.status(200).send({ data: user });
  } catch (error) {
    console.log("Error occurs while checking the login credentials:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const refreshToken = async (req, res) => {
  try {

    const REFRESH_TOKEN = req.headers.authorization.split(" ")[1];

    if (!REFRESH_TOKEN) {
      return res.status(400).send({ msg: "refresh_token header is required" });
    }


    const result = await authService.generateUserTokenByRefreshToken(
      REFRESH_TOKEN
    );


    res.status(200).json(result);
  } catch (error) {
    console.log("Error occurs while checking the refresh token:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = { login, refreshToken };
