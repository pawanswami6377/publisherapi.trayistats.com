const crypto = require("crypto");
const { executeQuery, executeInsert } = require("../db/querywrapper");

const VENDOR_ROLE_ID = 12;

class AuthDao {
    async findUserByUserName(userName) {
        const query = `
            SELECT TOP 1
                u.Id, u.Name, u.UserName, u.Password, u.UserRoleId, u.ClientId,
                u.IsActive, u.IsTest, u.LogoutUser, u.PasswordSetAt, u.CompanyId,
                v.VendorGUID, v.Name AS VendorName, v.IsActive AS VendorIsActive
            FROM tsplatform.users u
            LEFT JOIN tsplatform.vendor v
                ON v.VendorGUID = u.ClientId AND v.IsActive = 1
            WHERE u.UserName = ? AND u.UserRoleId = ?
        `;
        const rows = await executeQuery(query, [userName, VENDOR_ROLE_ID]);
        return rows[0] || null;
    }

    async findUserById(id) {
        const query = `
            SELECT TOP 1
                u.Id, u.Name, u.UserName, u.UserRoleId, u.ClientId,
                u.IsActive, u.IsTest, u.LogoutUser, u.PasswordSetAt, u.CompanyId,
                v.VendorGUID, v.Name AS VendorName, v.IsActive AS VendorIsActive
            FROM tsplatform.users u
            LEFT JOIN tsplatform.vendor v
                ON v.VendorGUID = u.ClientId AND v.IsActive = 1
            WHERE u.Id = ? AND u.UserRoleId = ?
        `;
        const rows = await executeQuery(query, [id, VENDOR_ROLE_ID]);
        return rows[0] || null;
    }

    async createVendorAndUser({ name, companyName, userName, encryptedPassword, isTest = 0 }) {
        const now = new Date();
        const vendorGuid = crypto.randomUUID();
        const safeVendorName = (companyName || name).slice(0, 64);
        const safeContactName = name.slice(0, 64);
        const safeEmail = userName.slice(0, 64);
        const testFlag = isTest ? 1 : 0;

        const vendorQuery = `
            INSERT INTO tsplatform.vendor (VendorGUID, Name, ContactName, EmailAddress, IsActive, IsTest, CreatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        const vendorId = await executeInsert(vendorQuery, [
            vendorGuid,
            safeVendorName,
            safeContactName,
            safeEmail,
            1,
            testFlag,
            now
        ]);

        const userQuery = `
            INSERT INTO tsplatform.users (Name, UserName, Password, UserRoleId, ClientId, IsActive, CreatedAt, IsTest, LogoutUser, PasswordSetAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const userId = await executeInsert(userQuery, [
            safeContactName,
            safeEmail,
            encryptedPassword,
            VENDOR_ROLE_ID,
            vendorGuid,
            1,
            now,
            testFlag,
            0,
            now
        ]);

        return { userId, vendorId, vendorGuid };
    }
}

module.exports = new AuthDao();
