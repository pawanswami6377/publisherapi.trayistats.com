const express = require("express");
const publicRoute = require("./publicRoute");
const privateRoute = require("./privateRoute");

const router = express.Router();

router.use(publicRoute);
router.use(privateRoute);

module.exports = router;
