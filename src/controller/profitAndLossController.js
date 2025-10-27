const { profitAndLossService } = require("../service");

const getProfitAndLossSummary = async (req, res) => {
  try {
    const { filterType, fromMonth, toMonth, month, ...filters } = req.query;
    const profitAndLossSummary =
      await profitAndLossService.getProfitAndLossSummary({
        filters,
        filterType,
        fromMonth,
        toMonth,
        month,
      });
    return res.status(200).send({ data: profitAndLossSummary });
  } catch (error) {
    console.log("Error occurs while getting Profit And Loss Summary:", error);
    return res.status(500).send({ message: error?.message || "" });
  }
};

module.exports = {
  getProfitAndLossSummary,
};
