const database = require("../dao");
const { encryptPassword, decryptPassword } = require("../utils/crypto");
const { signToken } = require("../utils/jwt");
const { message } = require("../helper/message");

const VENDOR_ROLE_ID = 12;
const PASSWORD_EXPIRY_DAYS = 30;

function createHttpError(status, errorMessage, code) {
    const error = new Error(errorMessage);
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
        return diffInDays > PASSWORD_EXPIRY_DAYS;
    }

    formatUser(user) {
        return {
            id: user.Id,
            name: user.Name,
            email: user.UserName,
            userRoleId: user.UserRoleId,
            vendorGuid: user.VendorGUID || user.ClientId || null,
            vendorName: user.VendorName || null,
            isActive: Boolean(user.IsActive),
            passwordSetAt: user.PasswordSetAt || null
        };
    }

    buildAuthToken(user) {
        return signToken({
            Id: user.Id,
            UserName: user.UserName,
            UserRoleId: user.UserRoleId,
            VendorGUID: user.VendorGUID || user.ClientId || null,
            IsActive: user.IsActive
        });
    }

    async signup({ name, company, email, password }) {
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await database.authDao.findUserByUserName(normalizedEmail);

        if (existingUser) {
            throw createHttpError(409, message.IS_EMAIL_EXIST);
        }

        const encryptedPassword = encryptPassword(password);
        const { userId } = await database.authDao.createVendorAndUser({
            name: name.trim(),
            companyName: company ? company.trim() : name.trim(),
            userName: normalizedEmail,
            encryptedPassword
        });

        const createdUser = userId ? await database.authDao.findUserById(userId) : null;
        if (!createdUser) {
            throw createHttpError(500, message.CREATE_FAILED);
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
            throw createHttpError(401, message.UN_AUTHORIZED);
        }

        if (Number(user.UserRoleId) !== VENDOR_ROLE_ID) {
            throw createHttpError(403, message.ROLE_DENIED);
        }

        if (Number(user.IsActive) !== 1) {
            throw createHttpError(403, message.ACCOUNT_DEACTIVATE);
        }

        if (!user.Password) {
            throw createHttpError(401, message.PASSWORD_NOT_SET);
        }

        const decryptedPassword = decryptPassword(user.Password);
        if (!decryptedPassword || decryptedPassword !== password) {
            throw createHttpError(401, message.UN_AUTHORIZED);
        }

        if (this.isPasswordExpired(user.PasswordSetAt)) {
            throw createHttpError(403, message.EXPIRE_PASS, "PASSWORD_EXPIRED");
        }

        return {
            user: this.formatUser(user),
            authToken: this.buildAuthToken(user)
        };
    }

    async getProfile(userId) {
        const user = await database.authDao.findUserById(userId);
        if (!user) {
            throw createHttpError(404, message.NOT_FOUND);
        }

        if (Number(user.UserRoleId) !== VENDOR_ROLE_ID) {
            throw createHttpError(403, message.ROLE_DENIED);
        }

        if (Number(user.IsActive) !== 1) {
            throw createHttpError(403, message.ACCOUNT_DEACTIVATE);
        }

        if (this.isPasswordExpired(user.PasswordSetAt)) {
            throw createHttpError(403, message.EXPIRE_PASS, "PASSWORD_EXPIRED");
        }

        return this.formatUser(user);
    }
}

module.exports = new AuthService();
