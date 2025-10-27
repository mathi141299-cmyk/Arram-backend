const { Op } = require("sequelize");
const {
  Customer,
  Bill,
  Address,
  Area,
  City,
  Branch,
  Village,
  Taluk,
  Feedback,
  Adjustment,
  UnAccountedData,
} = require("../config/db")?.models;
const { createCustomer, updateCustomerById } = require("./customerService");
const moment = require("moment");
const { getPagination, getFormedFilters, adminIds } = require("../util");
const sequelize = require("../config/db");

const createBillData = async (data, branchId, userId) => {
  try {
    //     // let bills = [];
    let tokenNo = 1;
    if (data.customer) {
      const customer = await Customer.findOne({
        where: {
          [Op.and]: [
            { name: data?.customer?.name },
            { mobile: data?.customer?.mobile },
          ],
        },
      });

      if (customer && customer.id) {
        data.customer.address.id = customer.addressId;
        await updateCustomerById(customer.id, data.customer, userId);
        data.bill.customerId = customer.id;
      } else {
        const newCustomer = await createCustomer(
          data.customer,
          branchId,
          userId
        );
        data.bill.customerId = newCustomer.id;
      }
    }

    const lastBill = await Bill.findOne({
      order: [["createdAt", "DESC"]],
      where: { tokenNo: { [Op.ne]: null }, branchId: branchId },
    });

    if (lastBill) {
      const lastBillCreatedAt = moment(lastBill.createdAt);
      const today = moment().startOf("day");

      if (lastBillCreatedAt.isSame(today, "day")) {
        tokenNo = lastBill.tokenNo + 1;
      }
    }
    //     // if (data.isSeparate) {
    //     //   const totalAmount = data.bill.amount / data.bill.quantity;
    //     //   for (let i = 0; i < data.bill.quantity; i++) {
    //     //     const billData = {
    //     //       amount: totalAmount,
    //     //       branchId: data.bill.branchId,
    //     //       price: data.bill.price,
    //     //       userId: data.bill.userId,
    //     //       customerId: data.bill.customerId,
    //     //       quantity: 1,
    //     //     };

    //     //     const bill = await Bill.create(billData);
    //     //     bills.push(bill);
    //     //   }
    //     // } else {
    //     // const bill = await Bill.create(data.bill);
    //     //   bills.push(bill);
    //     // }
    const billData = {
      ...data.bill,
      userId,
      tokenNo,
      branchId: branchId,
      createdBy: userId,
      updatedBy: userId,
    };
    const bill = await Bill.create(billData);
    return bill;
  } catch (error) {
    console.log("Error occurs while creating the bill:", error);
    throw error;
  }
};

const getAllBillsData = async ({
  filters,
  page,
  size,
  address,
  area,
  order,
  column,
  branchIdToFind,
  userId,
  module,
  fromDate,
  toDate,
  panchayatId,
}) => {
  try {
    const { limit, offset } = getPagination(page, size);

    const customerFilters = getFormedFilters({
      name: filters.name,
      mobile: filters.mobile,
    });

    const addressFilter = address
      ? { address: { [Op.iLike]: `%${address}%` } }
      : {};

    let appointmentSort = [];

    if (["reason", "status", "tokenNo", "quantity", "price"].includes(column)) {
      appointmentSort.push([column, order]);
    }
    if (["date", "createdAt"].includes(column)) {
      appointmentSort.push(["createdAt", order]);
    }
    if (["name", "mobile", "gender", "age"].includes(column)) {
      appointmentSort.push([
        { model: Customer, as: "customer" },
        column,
        order,
      ]);
    }
    if (["address"].includes(column)) {
      appointmentSort.push([
        { model: Customer, as: "customer" },
        { model: Address, as: "address" },
        column,
        order,
      ]);
    }
    if (["area"].includes(column)) {
      appointmentSort.push([
        { model: Customer, as: "customer" },
        { model: Address, as: "address" },
        { model: Area, as: "area" },
        "name",
        order,
      ]);
    }
    if (["branch"].includes(column)) {
      appointmentSort.push([{ model: Branch, as: "branch" }, "name", order]);
    }

    appointmentSort.push(["createdAt", "DESC"]);

    if (filters.gender) {
      customerFilters.gender = filters.gender;
    }

    column
      ? appointmentSort
      : appointmentSort.push(["createdAt", "DESC"], ["tokenNo", "DESC"]);

    const whereCondition = {};

    if (!adminIds?.includes(Number(userId))) {
      whereCondition.branchId = branchIdToFind;
    }

    const selectedFromDate = moment.utc(fromDate).format("YYYY-MM-DD");
    const selectedToDate = moment.utc(toDate).format("YYYY-MM-DD");

    if (fromDate !== undefined && toDate === undefined) {
      whereCondition.createdAt = {
        [Op.gte]: `${selectedFromDate} 00:00:00`,
      };
    }

    if (toDate !== undefined && fromDate === undefined) {
      if (!whereCondition.createdAt) {
        whereCondition.createdAt = {};
      }
      whereCondition.createdAt[Op.lte] = `${selectedToDate} 23:59:59`;
    }

    if (toDate !== undefined && fromDate !== undefined) {
      if (!whereCondition.createdAt) {
        whereCondition.createdAt = {};
      }

      whereCondition.createdAt[Op.between] = [
        `${selectedFromDate} 00:00:00`,
        `${selectedToDate} 23:59:59`,
      ];
    }

    const areaWhereCondition = {};

    if (area) {
      areaWhereCondition.name = { [Op.iLike]: `%${area}%` };
    }
    if (panchayatId) {
      areaWhereCondition.id = panchayatId;
    }

    const isRequired =
      Object.keys(areaWhereCondition).length > 0 ||
      Object.keys(customerFilters).length > 0 ||
      Object.keys(addressFilter).length > 0;

    // console.log(
    //   "mnmnmn areaWhereCondition,customerFilters,addressFilter,isRequired from main",
    //   areaWhereCondition,
    //   customerFilters,
    //   addressFilter,
    //   isRequired
    // );

    const bills = await Bill.findAndCountAll({
      where: whereCondition,
      include: [
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          required: isRequired,
          include: [
            {
              model: Address,
              as: "address",
              where: addressFilter,
              required: isRequired,
              include: [
                {
                  model: Area,
                  as: "area",
                  where: areaWhereCondition,
                  // where: { id: "47" },
                  required: isRequired,
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
                {
                  model: City,
                  as: "city",
                  required: isRequired,
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
              ],
            },
          ],
        },
        {
          model: Branch,
          as: "branch",
        },
      ],
      limit,
      offset,
      order: appointmentSort,
    });

    const today = new Date();
    // Set the time to the start of the day (midnight)
    today.setHours(0, 0, 0, 0);

    // Find all bills where created_at equals today and sum all the quantities
    const todayQuantities = await Bill.sum("quantity", {
      where: {
        ...whereCondition,
        createdAt: {
          [Op.gte]: today, // Greater than or equal to today's date
          [Op.lt]: new Date(today.getTime() + 86400000), // Less than tomorrow's date
        },
      },
    });

    const transformedData = bills.rows.map((items) => {
      const item = items.toJSON();
      return {
        Branch: item?.branch?.name ? item?.branch?.name : null,
        Date: moment(item?.createdAt).format("DD-MM-YYYY"),
        Customer: item?.customer?.name ? item?.customer?.name : null,
        Mobile: item?.customer?.mobile ? item?.customer?.mobile : null,
        Panchayat: item?.customer?.address?.area?.name
          ? item?.customer?.address?.area?.name
          : null,
        Quantity: item?.quantity ? item?.quantity : null,
        Price: item?.price ? item?.price : null,
        "Token No": item?.tokenNo ? item?.tokenNo : null,
      };
    });

    const allBills = await Bill.findAll({
      where: whereCondition,
      include: [
        {
          model: Customer,
          as: "customer",
          where: customerFilters,
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          required: isRequired,
          include: [
            {
              model: Address,
              as: "address",
              where: addressFilter,
              required: isRequired,
              include: [
                {
                  model: Area,
                  as: "area",
                  where: areaWhereCondition,
                  // where: { id: "47" },
                  required: isRequired,
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
                {
                  model: City,
                  as: "city",
                  required: isRequired,
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
              ],
            },
          ],
        },
        {
          model: Branch,
          as: "branch",
        },
      ],
      order: appointmentSort,
    });

    const transformedAllBills = allBills.map((item) => {
      // const item = items.toJSON();
      return {
        Quantity: item?.quantity ? item?.quantity : null,
        Price: item?.price ? item?.price : null,
      };
    });

    const totalQuantityAndPrice = transformedAllBills.reduce(
      (acc, obj) => {
        acc.totalQuantity += obj.Quantity;
        acc.totalPrice += obj.Price * obj.Quantity;
        return acc;
      },
      { totalQuantity: 0, totalPrice: 0 }
    );

    const selectedDate = moment(today).format("YYYY-MM-DD");

    let todayBillAdjustmentWhereCondition = {};

    if (Number(userId) !== 1) {
      todayBillAdjustmentWhereCondition.branchId = branchIdToFind;
    }

    const todayBillAdjustment = await Adjustment.sum("quantity", {
      where: {
        ...todayBillAdjustmentWhereCondition,
        date: selectedDate,
      },
      raw: true,
    });

    let totalBillAdjustmentWhereCondition = {};

    if (Number(userId) !== 1) {
      totalBillAdjustmentWhereCondition.createdBy = userId;
    }

    if (Number(userId) !== 1) {
      totalBillAdjustmentWhereCondition.branchId = branchIdToFind;
    }

    const totalBillAdjustment = await Adjustment.sum("quantity", {
      where: totalBillAdjustmentWhereCondition,
    });

    let totalBillsUnAccountedWhereCondition = {};

    if (Number(userId) !== 1) {
      totalBillsUnAccountedWhereCondition.branchId = branchIdToFind;
    }

    const totalBillsUnAccounted = await UnAccountedData.sum("count", {
      where: { ...totalBillsUnAccountedWhereCondition, module: "Restaurant" },
    });

    // const consolidatedTotalBills =
    //   totalQuantityAndPrice.totalQuantity +
    //   totalBillsUnAccounted -
    //   totalBillAdjustment;

    let consolidatedTotalBills;

    let isUnAccountedUpdatedToday = await UnAccountedData.findOne({
      where: {
        branchId: 1,
        module: "Restaurant",
        updatedAt: {
          [Op.gte]: today, // Check if updatedAt is greater than or equal to today
        },
      },
    });

    if (isUnAccountedUpdatedToday) {
      consolidatedTotalBills = totalBillsUnAccounted;
    } else {
      consolidatedTotalBills =
        todayQuantities - todayBillAdjustment + totalBillsUnAccounted;
    }

    return {
      ...bills,
      // totalQuantity: totalQuantity.getDataValue("totalQuantity"),
      todayQuantities: todayQuantities - todayBillAdjustment,
      // totalPrice: totalPrice.getDataValue("totalPrice"),
      transformedData: transformedData,
      totalQuantity: consolidatedTotalBills,
      totalPrice: consolidatedTotalBills * 20,
      todayBillAdjustment: todayBillAdjustment || 0, //header today adjustment for bill
      totalBillAdjustment: totalBillAdjustment || 0, //header total adjustment for bill
      count: allBills?.length,
    };
  } catch (error) {
    console.log("Error occurs while creating the address:", error);
    throw error;
  }
};

const getBillById = async (id) => {
  try {
    const bill = await Bill.findOne({
      where: { id },
      include: [
        {
          model: Customer,
          as: "customer",
          attributes: {
            exclude: ["createdAt", "updatedAt"],
          },
          include: [
            {
              model: Address,
              as: "address",
              include: [
                {
                  model: Village,
                  as: "village",
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
                {
                  model: Area,
                  as: "area",
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                  include: [
                    {
                      model: Taluk,
                      as: "taluk",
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
                },
                {
                  model: City,
                  as: "city",
                  attributes: {
                    exclude: ["createdAt", "updatedAt"],
                  },
                },
              ],
            },
          ],
        },
      ],
      attributes: {
        exclude: ["customer_id"],
      },
    });

    const customerAreaName = bill?.customer?.address?.area.toJSON();
    const customerVillage = bill?.customer?.address?.village?.id;

    let villageData;

    if (!customerVillage) {
      if (customerAreaName) {
        villageData = await Village.findOne({
          where: { name: customerAreaName.name },
        });
      }
    }

    return {
      ...bill.toJSON(),
      villageData: villageData ? villageData.toJSON() : null,
    };
  } catch (error) {
    console.log("Error occurs while creating the address:", error);
    throw error;
  }
};

const updateBillById = async (id, data, branchId, userId) => {
  try {
    if (data.customer) {
      const customer = await Customer.findOne({
        where: {
          [Op.and]: [
            { name: data?.customer?.name },
            { mobile: data?.customer?.mobile },
          ],
        },
      });

      if (customer && customer.id) {
        await updateCustomerById(customer.id, data.customer);
        data.bill.customerId = customer.id;
      } else {
        // delete data?.customer?.address?.id;
        // delete data?.customer?.id;
        const newCustomer = await createCustomer(
          data.customer,
          branchId,
          userId
        );
        data.bill.customerId = newCustomer.id;
      }
    }
    const billData = {
      ...data.bill,
      userId,
      branchId: branchId,
      createdBy: userId,
      updatedBy: userId,
    };
    const bill = await Bill.update(billData, {
      where: { id: id },
    });
    if (bill) {
      return await Bill.findOne({ where: { id } });
    }
  } catch (error) {
    console.log("Error occurs while creating the bill:", error);
    throw error;
  }
};

module.exports = {
  createBillData,
  getAllBillsData,
  getBillById,
  updateBillById,
};
