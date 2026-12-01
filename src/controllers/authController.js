const service = require("../services");

class AuthController {
    async signup(req, res) {
        const data = await service.authService.signup(req.body);
        return res.status(201).json({
            success: true,
            message: "Vendor account created successfully",
            data
        });
    }

    async login(req, res) {
        const data = await service.authService.login(req.body);
        return res.status(200).json({
            success: true,
            message: "Login successful",
            data
        });
    }

    async getProfile(req, res) {
        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            data: req.user
        });
    }
}

module.exports = new AuthController();
