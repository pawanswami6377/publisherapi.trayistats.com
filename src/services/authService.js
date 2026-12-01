const { config } = require("../config/env");
const database = require("../dao");
const { encryptPassword, decryptPassword } = require("../utils/crypto");
const { signToken } = require("../utils/jwt");

function createHttpError(status, message, code) {
    const error = new Error(message);
    error.status = status;
    if (code) {
        error.code = code;
    }
    return error;
}

class AuthService {
    isPasswordExpired(passwordSetAt) {
        if (!passwordSetAt) {
            return false;
        }
        const diffInMs = Date.now() - new Date(passwordSetAt).getTime();
        const diffInDays = diffInMs / (1000 * 60 * 60 * 24);
        return diffInDays > config.passwordExpiryDays;
    }

    formatUser(user) {
        return {
            id: user.Id,
            name: user.Name,
            email: user.UserName,
            userRoleId: user.UserRoleId,
            isActive: Boolean(user.IsActive),
            passwordSetAt: user.PasswordSetAt || null
        };
    }

    buildAuthToken(user) {
        return signToken({
            Id: user.Id,
            UserName: user.UserName,
            UserRoleId: user.UserRoleId,
            IsActive: user.IsActive
        });
    }

    async signup({ name, email, password }) {
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await database.authDao.findUserByUserName(normalizedEmail);

        if (existingUser) {
            throw createHttpError(409, "An account with this email already exists");
        }

        const encryptedPassword = encryptPassword(password);
        const insertedId = await database.authDao.createVendorUser({
            name: name.trim(),
            userName: normalizedEmail,
            encryptedPassword
        });

        const createdUser = insertedId ? await database.authDao.findUserById(insertedId) : null;
        if (!createdUser) {
            throw createHttpError(500, "Failed to create user account");
        }

        return {
            user: this.formatUser(createdUser),
            authToken: this.buildAuthToken(createdUser)
        };
    }

    async login({ email, password }) {
        const normalizedEmail = email.trim();
        const user = await database.authDao.findUserByUserName(normalizedEmail);

        if (!user) {
            throw createHttpError(401, "Invalid email or password");
        }

        if (Number(user.UserRoleId) !== config.vendorRoleId) {
            throw createHttpError(403, "Access denied for this account role");
        }

        if (Number(user.IsActive) !== 1) {
            throw createHttpError(403, "Account is deactivated");
        }

        if (!user.Password) {
            throw createHttpError(401, "Password is not set for this account");
        }

        const decryptedPassword = decryptPassword(user.Password);
        if (!decryptedPassword || decryptedPassword !== password) {
            throw createHttpError(401, "Invalid email or password");
        }

        if (this.isPasswordExpired(user.PasswordSetAt)) {
            throw createHttpError(
                403,
                "Password has expired after 30 days. Please generate a new password.",
                "PASSWORD_EXPIRED"
            );
        }

        return {
            user: this.formatUser(user),
            authToken: this.buildAuthToken(user)
        };
    }

    async getProfile(userId) {
        const user = await database.authDao.findUserById(userId);
        if (!user) {
            throw createHttpError(404, "User not found");
        }

        if (Number(user.UserRoleId) !== config.vendorRoleId || Number(user.IsActive) !== 1) {
            throw createHttpError(403, "Account is not authorized or deactivated");
        }

        if (this.isPasswordExpired(user.PasswordSetAt)) {
            throw createHttpError(
                403,
                "Password has expired after 30 days. Please generate a new password.",
                "PASSWORD_EXPIRED"
            );
        }

        return this.formatUser(user);
    }
}

module.exports = new AuthService();
