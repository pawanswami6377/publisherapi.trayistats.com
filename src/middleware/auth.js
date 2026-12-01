const { verifyToken } = require("../utils/jwt");
const service = require("../services");

async function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization || "";
        if (!authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authorization token is required"
            });
        }

        const token = authHeader.slice(7).trim();
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authorization token is required"
            });
        }

        const decoded = verifyToken(token);
        const profile = await service.authService.getProfile(decoded.Id);
        req.user = profile;
        return next();
    } catch (error) {
        if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }
        return next(error);
    }
}

module.exports = {
    authenticate
};
