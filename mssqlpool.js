const sql = require("mssql");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

let pool = null;

function getDatabaseConfig() {
    const required = [
        "MS_DATABASE_SERVER",
        "MS_DATABASE_USER",
        "MS_DATABASE_PASSWORD",
        "MS_DATABASE_DATABASE"
    ];

    for (const key of required) {
        const value = process.env[key];

        if (!value || value.startsWith("YOUR_")) {
            throw new Error(`Please configure ${key} in your .env file`);
        }
    }

    return {
        server: process.env.MS_DATABASE_SERVER,
        port: Number(process.env.MS_DATABASE_PORT || 1433),
        user: process.env.MS_DATABASE_USER,
        password: process.env.MS_DATABASE_PASSWORD,
        database: process.env.MS_DATABASE_DATABASE,
        connectionTimeout: Number(process.env.MS_DATABASE_CONNECTION_TIMEOUT || 60000),
        requestTimeout: Number(process.env.MS_DATABASE_REQUEST_TIMEOUT || 60000),
        options: {
            encrypt: String(process.env.MS_DATABASE_ENCRYPT).toLowerCase() === "true",
            trustServerCertificate:
                String(process.env.MS_DATABASE_TRUST_SERVER_CERTIFICATE).toLowerCase() === "true",
            enableArithAbort: true
        },
        pool: {
            min: Number(process.env.MS_DATABASE_POOL_MIN || 0),
            max: Number(process.env.MS_DATABASE_POOL_MAX || 10),
            idleTimeoutMillis: 30000
        }
    };
}

async function connectDatabase() {
    if (pool && pool.connected) {
        return pool;
    }

    const newPool = new sql.ConnectionPool(getDatabaseConfig());
    newPool.on("error", (error) => {
        console.error("MSSQL Pool Error:", error.message);
    });

    try {
        await newPool.connect();
        pool = newPool;
        console.log("MSSQL Database Connected Successfully");
        return pool;
    } catch (error) {
        try {
            await newPool.close();
        } catch (_) {}
        pool = null;
        throw error;
    }
}

function getDatabasePool() {
    if (!pool || !pool.connected) {
        throw new Error("Database is not connected");
    }
    return pool;
}

function isDatabaseConnected() {
    return Boolean(pool && pool.connected);
}

async function disconnectDatabase() {
    if (pool) {
        await pool.close();
        pool = null;
        console.log("MSSQL Database Disconnected");
    }
}

module.exports = {
    sql,
    connectDatabase,
    getDatabasePool,
    isDatabaseConnected,
    disconnectDatabase
};
