const express = require("express");
const { authController } = require("../controllers");
const { validateBody } = require("../middleware/validate");
const { authenticate } = require("../middleware/auth");
const { signupSchema, loginSchema } = require("../validators/authValidator");

const router = express.Router();

router.post("/signup", validateBody(signupSchema), authController.signup);
router.post("/login", validateBody(loginSchema), authController.login);
router.get("/me", authenticate, authController.getProfile);

module.exports = router;
