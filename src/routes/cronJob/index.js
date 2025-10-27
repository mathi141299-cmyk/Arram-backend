const { Router } = require("express");
const { assignJob } = require("../../cronJob/cronjob");

const router = Router();

router.get("/", assignJob);

module.exports = router;
