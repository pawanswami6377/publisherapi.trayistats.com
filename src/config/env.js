const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

function parseBoolean(value, defaultValue = false) {
    if (value === undefined || value === null || value === "") {
        return defaultValue;
    }
    return String(value).toLowerCase() === "true";
}

function getRequiredEnv(key) {
    const value = process.env[key];
    if (!value || value.startsWith("YOUR_")) {
        throw new Error(`Please configure ${key} in your .env file`);
    }
    return value;
}

const config = {
    port: Number(process.env.PORT) || 5000,
    nodeEnv: process.env.NODE_ENV || "development",
    corsOrigin: process.env.CORS_ORIGIN || "*",
    cryptoSecret: process.env.CRYPTO_SECRET || "Algo_&^%$#_algo",
    jwtSecret: process.env.JWT_SECRET || "abcdefgdjkjhgjhjh3234343@4345ghgh",
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "12h",
    passwordExpiryDays: Number(process.env.PASSWORD_EXPIRY_DAYS) || 30,
    vendorRoleId: 12
};

function getDatabaseConfig() {
    return {
        server: getRequiredEnv("MS_DATABASE_SERVER"),
        port: Number(process.env.MS_DATABASE_PORT || 1433),
        user: getRequiredEnv("MS_DATABASE_USER"),
        password: getRequiredEnv("MS_DATABASE_PASSWORD"),
        database: getRequiredEnv("MS_DATABASE_DATABASE"),
        connectionTimeout: Number(process.env.MS_DATABASE_CONNECTION_TIMEOUT || 60000),
        requestTimeout: Number(process.env.MS_DATABASE_REQUEST_TIMEOUT || 60000),
        options: {
            encrypt: parseBoolean(process.env.MS_DATABASE_ENCRYPT, true),
            trustServerCertificate: parseBoolean(process.env.MS_DATABASE_TRUST_SERVER_CERTIFICATE, true),
            enableArithAbort: true
        },
        pool: {
            min: Number(process.env.MS_DATABASE_POOL_MIN || 0),
            max: Number(process.env.MS_DATABASE_POOL_MAX || 10),
            idleTimeoutMillis: 30000
        }
    };
}

module.exports = {
    config,
    getDatabaseConfig
};
