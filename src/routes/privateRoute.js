const express = require("express");
const { authController } = require("../controllers");
const { authenticate } = require("../middleware/auth");

const privateRoute = express.Router();

privateRoute.use(authenticate);
privateRoute.get("/auth/me", authController.getProfile);

module.exports = privateRoute;
