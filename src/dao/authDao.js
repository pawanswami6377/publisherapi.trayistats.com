const { executeQuery, executeInsert } = require("../db/querywrapper");
const { config } = require("../config/env");

class AuthDao {
    async findUserByUserName(userName) {
        const query = `
            SELECT TOP 1 Id, Name, UserName, Password, UserRoleId, ClientId, IsActive, IsTest, LogoutUser, PasswordSetAt, CompanyId
            FROM tsplatform.users
            WHERE UserName = ?
        `;
        const rows = await executeQuery(query, [userName]);
        return rows[0] || null;
    }

    async findUserById(id) {
        const query = `
            SELECT TOP 1 Id, Name, UserName, UserRoleId, ClientId, IsActive, IsTest, LogoutUser, PasswordSetAt, CompanyId
            FROM tsplatform.users
            WHERE Id = ?
        `;
        const rows = await executeQuery(query, [id]);
        return rows[0] || null;
    }

    async createVendorUser({ name, userName, encryptedPassword, isTest = 0 }) {
        const query = `
            INSERT INTO tsplatform.users (Name, UserName, Password, UserRoleId, IsActive, CreatedAt, IsTest, LogoutUser, PasswordSetAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const now = new Date();
        const values = [name, userName, encryptedPassword, config.vendorRoleId, 1, now, isTest ? 1 : 0, 0, now];

        return executeInsert(query, values);
    }
}

module.exports = new AuthDao();
