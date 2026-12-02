const service = require("../services");
const { message } = require("../helper/message");

class AuthController {
    async signup(req, res, next) {
        try {
            const data = await service.authService.signup(req.body);
            return res.status(201).json({
                success: true,
                message: message.CREATED,
                data
            });
        } catch (error) {
            return next(error);
        }
    }

    async login(req, res, next) {
        try {
            const data = await service.authService.login(req.body);
            return res.status(200).json({
                success: true,
                message: message.LOGIN_SUCCESS,
                data
            });
        } catch (error) {
            return next(error);
        }
    }

    async getProfile(req, res, next) {
        try {
            return res.status(200).json({
                success: true,
                message: message.FETCHED,
                data: req.user
            });
        } catch (error) {
            return next(error);
        }
    }
}

module.exports = new AuthController();
