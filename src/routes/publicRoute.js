const express = require("express");
const { authController } = require("../controllers");
const { validateBody } = require("../middleware/validate");
const { signupSchema, loginSchema } = require("../validators/authValidator");

const publicRoute = express.Router();

publicRoute.post("/auth/signup", validateBody(signupSchema), authController.signup);
publicRoute.post("/auth/login", validateBody(loginSchema), authController.login);

module.exports = publicRoute;
