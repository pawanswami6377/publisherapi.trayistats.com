const { verifyToken } = require("../utils/jwt");
const service = require("../services");
const { message } = require("../helper/message");

function extractToken(req) {
    const authHeader = req.headers.authorization || "";
    if (authHeader.startsWith("Bearer ")) {
        return authHeader.slice(7).trim();
    }
    if (typeof req.headers.ts_token === "string") {
        return req.headers.ts_token.trim();
    }
    return "";
}

async function authenticate(req, res, next) {
    try {
        const token = extractToken(req);
        if (!token) {
            return res.status(401).json({
                success: false,
                message: message.TOKEN_REQUIRED
            });
        }

        const decoded = verifyToken(token);
        const profile = await service.authService.getProfile(decoded.Id);
        req.user = profile;
        req.tokenResult = decoded;
        return next();
    } catch (error) {
        if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
            return res.status(401).json({
                success: false,
                message: message.TOKEN_INVALID
            });
        }
        return next(error);
    }
}

module.exports = {
    authenticate
};
