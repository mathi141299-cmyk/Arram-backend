const jwt = require("jsonwebtoken");
const { JWT_CONFIG } = require("../config");

const createToken = (payload, type = "access_token") => {
  const secret =
    type === "access_token"
      ? JWT_CONFIG.JWT_SECRET_FOR_ACCESS_TOKEN
      : JWT_CONFIG.JWT_SECRET_FOR_REFRESH_TOKEN;

  const expiry =
    type === "access_token"
      ? JWT_CONFIG.JWT_ACCESS_TOKEN_EXPIRY_SECONDS
      : JWT_CONFIG.JWT_REFRESH_TOKEN_EXPIRY_SECONDS;

  // expiry - token expiry time
  return jwt.sign(payload, secret, { expiresIn: expiry });
};

const generateUserTokens = (user) => {
  try {
    const access_token = createToken(user);
    const refresh_token = createToken(user, "refresh_token");
    return { access_token, refresh_token };
  } catch (error) {
    throw error;
  }
};

async function verifyToken(token, type = "access_token") {
  const secret =
    type === "access_token"
      ? JWT_CONFIG.JWT_SECRET_FOR_ACCESS_TOKEN
      : JWT_CONFIG.JWT_SECRET_FOR_REFRESH_TOKEN;

 

  const response = await new Promise((resolve, reject) => {
    try {
      jwt.verify(token, secret, async (err, payload) => {
        if (err) {
          console.log("error from jwt.verify", err);
          return reject(err); // the err contains JWT error data
        }
        // this payload contains user data
        return resolve(payload);
      });
    } catch (error) {
      reject(error);
    }
  });


  return response;
}

module.exports = { generateUserTokens, verifyToken, createToken };
