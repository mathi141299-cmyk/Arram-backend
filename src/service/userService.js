const { hashText } = require("../util");
const { User, Branch, Address, Area, City, Permission, Section } =
  require("../config/db")?.models;

const getAllUsersData = async () => {
  try {
    const users = await User.findAll({
      where: { isActive: 1 },
      include: [
        {
          model: Branch,
          as: "branch",
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
        },
        {
          model: Address,
          as: "address",
          include: [
            {
              model: Area,
              as: "area",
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
          attributes: {
            exclude: [
              "area_id",
              "areaId",
              "cityId",
              "city_id",
              "createdAt",
              "updatedAt",
            ],
          },
        },
      ],
      attributes: {
        exclude: [
          "address_id",
          "addressId",
          "branch_id",
          "branchId",
          "createdAt",
          "updatedAt",
        ],
      },
    });
    return users;
  } catch (error) {
    console.log("Error occurs while getting the all users:", error);
    throw error;
  }
};

const getUserDataById = async (id) => {
  try {
    const user = await User.findOne({
      where: { id },
      include: [
        {
          model: Branch,
          as: "branch",
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
        },
        {
          model: Address,
          as: "address",
          include: [
            {
              model: Area,
              as: "area",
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
          attributes: {
            exclude: [
              "area_id",
              "areaId",
              "cityId",
              "city_id",
              "createdAt",
              "updatedAt",
            ],
          },
        },
      ],
      attributes: {
        exclude: [
          "address_id",
          "addressId",
          "branch_id",
          "branchId",
          "createdAt",
          "updatedAt",
          "password",
        ],
      },
    });

    const permission = await Permission.findAll({
      where: { userId: id },
      include: {
        model: Section,
        as: "section",
      },
    });
    const sectionNames = permission.map((item) => item.section.name);

    return { ...user.toJSON(), permission: sectionNames };
  } catch (error) {
    console.log("Error occurs while getting the user:", error);
    throw error;
  }
};

const createUser = async (data) => {
  try {
    const { password, branch, mobile, userName } = data;
    if ((!password || !branch || !mobile, !userName)) {
      throw new Error("All fields are required");
    }
    let hashedPassword = await hashText(password);
    const user = await User.create({ ...data, password: hashedPassword });
    return user;
  } catch (error) {
    console.log("Error occurs while creating the user:", error);
    throw error;
  }
};

const updateUser = async (id, data) => {
  try {
    if (data.password) {
      data.password = await hashText(data.password);
    }
    const user = await User.update(data, { where: { id } });
    return user;
  } catch (error) {
    console.log("Error occurs while creating the user:", error);
    throw error;
  }
};

const deleteUser = async (id) => {
  try {
    const user = await User.destroy({
      where: {
        id,
      },
    });
    return user;
  } catch (error) {
    console.log("Error occurs while creating the user:", error);
    throw error;
  }
};

module.exports = {
  getAllUsersData,
  getUserDataById,
  createUser,
  updateUser,
  deleteUser,
};
