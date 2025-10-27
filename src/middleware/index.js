const { verifyToken } = require("../service/jwtService");

const validateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      console.log("No token in request");
      return res.sendStatus(401);
    }
    const decode = await verifyToken(token);


    const expirationTime = new Date(new Date(0).setUTCSeconds(decode.exp));
    const currentTime = Date.now();
    if (expirationTime - currentTime > 0) {
      const user = {
        userName: decode.userName,
        mobile: decode.mobile,
        branch: decode.branch,
        userId: decode.userId,
        branchId: decode.branchId,
      };


      req.userProfile = user;
      next();
    } else return res.sendStatus(401);
  } catch (error) {
    return res.sendStatus(401);
  }
};

module.exports = {
  validateUser,
};
