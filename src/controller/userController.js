const { userService } = require("../service");

const getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsersData();
    return res.status(200).send({ data: users });
  } catch (error) {
    console.log("Error occurs while getting the all users:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await userService.getUserDataById(id);
    return res.status(200).send({ data: user });
  } catch (error) {
    console.log("Error occurs while getting the user:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};
const getUserDetails = async (req, res) => {
  try {
    const { userId } = req.userProfile;

    const user = await userService.getUserDataById(userId);
    return res.status(200).send({ data: user });
  } catch (error) {
    console.log("Error occurs while getting the user:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const createUser = async (req, res) => {
  try {
    const data = req.body;
    const user = await userService.createUser(data);
    return res.status(200).send({ data: user });
  } catch (error) {
    console.log("Error occurs while creating the user:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const updateUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const user = await userService.updateUser(id, data);
    return res.status(200).send({ data: user });
  } catch (error) {
    console.log("Error occurs while updating the user:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

const deleteUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await userService.deleteUser(id);
    return res.status(200).send({ data: user });
  } catch (error) {
    console.log("Error occurs while deleting the user:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getUserDetails,
  getAllUsers,
  getUserById,
  createUser,
  updateUserById,
  deleteUserById,
};
